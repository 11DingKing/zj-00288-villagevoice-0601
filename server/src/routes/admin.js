const express = require("express");
const bcrypt = require("bcryptjs");
const { db } = require("../db");
const { generateToken, authMiddleware } = require("../middleware/auth");
const { upload } = require("../middleware/upload");
const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "请输入用户名和密码" });
  }

  const editor = db
    .prepare("SELECT * FROM editors WHERE username = ?")
    .get(username);
  if (!editor) {
    return res.status(401).json({ error: "用户名或密码错误" });
  }

  const isValid = bcrypt.compareSync(password, editor.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: "用户名或密码错误" });
  }

  const token = generateToken(editor.id, editor.username);
  res.json({
    token,
    user: { id: editor.id, username: editor.username },
  });
});

router.get("/stories", authMiddleware, (req, res) => {
  const {
    status,
    origin_province,
    theme,
    search,
    page = 1,
    limit = 20,
  } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = "WHERE 1=1";
  const params = {};

  if (status) {
    whereClause += " AND status = @status";
    params.status = status;
  }
  if (origin_province) {
    whereClause += " AND origin_province = @origin_province";
    params.origin_province = origin_province;
  }
  if (theme) {
    whereClause += " AND theme = @theme";
    params.theme = theme;
  }
  if (search) {
    whereClause +=
      " AND (title LIKE @search OR storyteller_name LIKE @search OR content LIKE @search)";
    params.search = `%${search}%`;
  }

  const countStmt = db.prepare(
    `SELECT COUNT(*) as total FROM stories ${whereClause}`,
  );
  const { total } = countStmt.get(params);

  const stmt = db.prepare(`
    SELECT id, submission_number, title, storyteller_name, origin_province,
           village_location, theme, status, views, likes, created_at, published_at
    FROM stories
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT @limit OFFSET @offset
  `);

  const stories = stmt.all({ ...params, limit: Number(limit), offset });

  res.json({ stories, total, page: Number(page), limit: Number(limit) });
});

router.get("/stories/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  const story = db.prepare("SELECT * FROM stories WHERE id = ?").get(id);

  if (!story) {
    return res.status(404).json({ error: "故事不存在" });
  }

  const exhibitions = db
    .prepare(
      `
    SELECT e.id, e.name, es.sort_order
    FROM exhibitions e
    JOIN exhibition_stories es ON e.id = es.exhibition_id
    WHERE es.story_id = ?
    ORDER BY es.sort_order ASC
  `,
    )
    .all(id);

  story.exhibitions = exhibitions;
  res.json(story);
});

router.put("/stories/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  const {
    title,
    storyteller_name,
    storyteller_age,
    origin_province,
    origin_city,
    village_location,
    village_name,
    theme,
    content,
    research_notes,
    status,
  } = req.body;

  const story = db.prepare("SELECT * FROM stories WHERE id = ?").get(id);
  if (!story) {
    return res.status(404).json({ error: "故事不存在" });
  }

  let published_at = story.published_at;
  if (status === "exhibited" && story.status !== "exhibited") {
    published_at = new Date().toISOString();
  }

  db.prepare(
    `
    UPDATE stories SET
      title = ?, storyteller_name = ?, storyteller_age = ?,
      origin_province = ?, origin_city = ?, village_location = ?, village_name = ?,
      theme = ?, content = ?, research_notes = ?, status = ?,
      published_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `,
  ).run(
    title,
    storyteller_name,
    storyteller_age || null,
    origin_province,
    origin_city || null,
    village_location,
    village_name || null,
    theme || null,
    content,
    research_notes || null,
    status,
    published_at,
    id,
  );

  const updated = db.prepare("SELECT * FROM stories WHERE id = ?").get(id);
  res.json(updated);
});

router.delete("/stories/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  db.prepare("DELETE FROM stories WHERE id = ?").run(id);
  res.json({ message: "删除成功" });
});

router.get("/exhibitions", authMiddleware, (req, res) => {
  const exhibitions = db
    .prepare(
      `
    SELECT e.*,
      (SELECT COUNT(*) FROM exhibition_stories WHERE exhibition_id = e.id) as story_count
    FROM exhibitions e
    ORDER BY e.sort_order ASC, e.id ASC
  `,
    )
    .all();

  res.json({ exhibitions });
});

router.get("/exhibitions/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE id = ?")
    .get(id);

  if (!exhibition) {
    return res.status(404).json({ error: "展区不存在" });
  }

  const stories = db
    .prepare(
      `
    SELECT s.id, s.title, s.storyteller_name, s.origin_province, s.status, es.sort_order
    FROM stories s
    JOIN exhibition_stories es ON s.id = es.story_id
    WHERE es.exhibition_id = ?
    ORDER BY es.sort_order ASC
  `,
    )
    .all(id);

  exhibition.stories = stories;
  res.json(exhibition);
});

router.post("/exhibitions", authMiddleware, (req, res) => {
  const { name, slug, description, intro_text, cover_color, sort_order } =
    req.body;

  if (!name || !slug) {
    return res.status(400).json({ error: "请填写展区名称和标识" });
  }

  const existing = db
    .prepare("SELECT id FROM exhibitions WHERE slug = ?")
    .get(slug);
  if (existing) {
    return res.status(400).json({ error: "该标识已存在" });
  }

  const info = db
    .prepare(
      `
    INSERT INTO exhibitions (name, slug, description, intro_text, cover_color, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `,
    )
    .run(
      name,
      slug,
      description || "",
      intro_text || "",
      cover_color || "#8B5A2B",
      sort_order || 0,
    );

  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE id = ?")
    .get(info.lastInsertRowid);
  res.json(exhibition);
});

router.put("/exhibitions/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  const {
    name,
    slug,
    description,
    intro_text,
    cover_color,
    sort_order,
    is_active,
  } = req.body;

  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE id = ?")
    .get(id);
  if (!exhibition) {
    return res.status(404).json({ error: "展区不存在" });
  }

  db.prepare(
    `
    UPDATE exhibitions SET
      name = ?, slug = ?, description = ?, intro_text = ?,
      cover_color = ?, sort_order = ?, is_active = ?
    WHERE id = ?
  `,
  ).run(
    name,
    slug,
    description || "",
    intro_text || "",
    cover_color || "#8B5A2B",
    sort_order || 0,
    is_active ?? 1,
    id,
  );

  const updated = db.prepare("SELECT * FROM exhibitions WHERE id = ?").get(id);
  res.json(updated);
});

router.delete("/exhibitions/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  db.prepare("DELETE FROM exhibitions WHERE id = ?").run(id);
  res.json({ message: "删除成功" });
});

router.post("/exhibitions/:id/stories", authMiddleware, (req, res) => {
  const { id } = req.params;
  const { story_id, sort_order = 0 } = req.body;

  if (!story_id) {
    return res.status(400).json({ error: "请选择故事" });
  }

  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE id = ?")
    .get(id);
  const story = db.prepare("SELECT * FROM stories WHERE id = ?").get(story_id);

  if (!exhibition || !story) {
    return res.status(404).json({ error: "展区或故事不存在" });
  }

  try {
    db.prepare(
      `
      INSERT INTO exhibition_stories (exhibition_id, story_id, sort_order)
      VALUES (?, ?, ?)
    `,
    ).run(id, story_id, sort_order);
  } catch (err) {
    return res.status(400).json({ error: "该故事已在此展区中" });
  }

  res.json({ message: "添加成功" });
});

router.delete(
  "/exhibitions/:id/stories/:storyId",
  authMiddleware,
  (req, res) => {
    const { id, storyId } = req.params;
    db.prepare(
      "DELETE FROM exhibition_stories WHERE exhibition_id = ? AND story_id = ?",
    ).run(id, storyId);
    res.json({ message: "移除成功" });
  },
);

router.put("/exhibitions/:id/stories/reorder", authMiddleware, (req, res) => {
  const { id } = req.params;
  const { order } = req.body;

  if (!Array.isArray(order)) {
    return res.status(400).json({ error: "排序数据格式错误" });
  }

  const stmt = db.prepare(`
    UPDATE exhibition_stories SET sort_order = ?
    WHERE exhibition_id = ? AND story_id = ?
  `);

  const tx = db.transaction(() => {
    order.forEach((storyId, index) => {
      stmt.run(index, id, storyId);
    });
  });

  tx();
  res.json({ message: "排序成功" });
});

router.get("/stats/dashboard", authMiddleware, (req, res) => {
  const totalStories = db
    .prepare("SELECT COUNT(*) as count FROM stories")
    .get().count;
  const pendingStories = db
    .prepare("SELECT COUNT(*) as count FROM stories WHERE status = 'pending'")
    .get().count;
  const exhibitedStories = db
    .prepare("SELECT COUNT(*) as count FROM stories WHERE status = 'exhibited'")
    .get().count;
  const draftStories = db
    .prepare("SELECT COUNT(*) as count FROM stories WHERE status = 'draft'")
    .get().count;
  const removedStories = db
    .prepare("SELECT COUNT(*) as count FROM stories WHERE status = 'removed'")
    .get().count;
  const totalExhibitions = db
    .prepare("SELECT COUNT(*) as count FROM exhibitions")
    .get().count;
  const totalViews = db
    .prepare("SELECT COALESCE(SUM(views), 0) as total FROM stories")
    .get().total;
  const totalLikes = db
    .prepare("SELECT COALESCE(SUM(likes), 0) as total FROM stories")
    .get().total;

  const byProvince = db
    .prepare(
      `
    SELECT origin_province as province,
      COUNT(*) as total_count,
      SUM(CASE WHEN status = 'exhibited' THEN 1 ELSE 0 END) as exhibited_count,
      COALESCE(SUM(views), 0) as total_views
    FROM stories
    GROUP BY origin_province
    ORDER BY total_count DESC
    LIMIT 10
  `,
    )
    .all();

  byProvince.forEach((item) => {
    item.exhibition_rate =
      item.total_count > 0
        ? Math.round((item.exhibited_count / item.total_count) * 100)
        : 0;
  });

  const byTheme = db
    .prepare(
      `
    SELECT theme,
      COUNT(*) as total_count,
      SUM(CASE WHEN status = 'exhibited' THEN 1 ELSE 0 END) as exhibited_count,
      COALESCE(SUM(views), 0) as total_views
    FROM stories
    WHERE theme IS NOT NULL AND theme != ''
    GROUP BY theme
    ORDER BY total_count DESC
    LIMIT 10
  `,
    )
    .all();

  byTheme.forEach((item) => {
    item.exhibition_rate =
      item.total_count > 0
        ? Math.round((item.exhibited_count / item.total_count) * 100)
        : 0;
  });

  const recentStories = db
    .prepare(
      `
    SELECT id, title, storyteller_name, status, created_at
    FROM stories
    ORDER BY created_at DESC
    LIMIT 5
  `,
    )
    .all();

  const popularStories = db
    .prepare(
      `
    SELECT id, title, storyteller_name, views, likes
    FROM stories
    WHERE status = 'exhibited'
    ORDER BY views DESC
    LIMIT 5
  `,
    )
    .all();

  res.json({
    summary: {
      total_stories: totalStories,
      pending_stories: pendingStories,
      exhibited_stories: exhibitedStories,
      draft_stories: draftStories,
      removed_stories: removedStories,
      total_exhibitions: totalExhibitions,
      total_views: totalViews,
      total_likes: totalLikes,
    },
    by_province: byProvince,
    by_theme: byTheme,
    recent_stories: recentStories,
    popular_stories: popularStories,
  });
});

router.get("/stats/by-province", authMiddleware, (req, res) => {
  const data = db
    .prepare(
      `
    SELECT origin_province as province,
      COUNT(*) as total_count,
      SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_count,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
      SUM(CASE WHEN status = 'exhibited' THEN 1 ELSE 0 END) as exhibited_count,
      SUM(CASE WHEN status = 'removed' THEN 1 ELSE 0 END) as removed_count,
      COALESCE(SUM(views), 0) as total_views
    FROM stories
    GROUP BY origin_province
    ORDER BY total_count DESC
  `,
    )
    .all();

  data.forEach((item) => {
    item.exhibition_rate =
      item.total_count > 0
        ? Math.round((item.exhibited_count / item.total_count) * 100)
        : 0;
  });

  res.json({ data });
});

router.get("/stats/by-theme", authMiddleware, (req, res) => {
  const data = db
    .prepare(
      `
    SELECT theme,
      COUNT(*) as total_count,
      SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_count,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
      SUM(CASE WHEN status = 'exhibited' THEN 1 ELSE 0 END) as exhibited_count,
      SUM(CASE WHEN status = 'removed' THEN 1 ELSE 0 END) as removed_count,
      COALESCE(SUM(views), 0) as total_views
    FROM stories
    WHERE theme IS NOT NULL AND theme != ''
    GROUP BY theme
    ORDER BY total_count DESC
  `,
    )
    .all();

  data.forEach((item) => {
    item.exhibition_rate =
      item.total_count > 0
        ? Math.round((item.exhibited_count / item.total_count) * 100)
        : 0;
  });

  res.json({ data });
});

router.get("/stats/comments", authMiddleware, (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  const comments = db
    .prepare(
      `
    SELECT c.*, s.title as story_title
    FROM comments c
    JOIN stories s ON c.story_id = s.id
    ORDER BY c.created_at DESC
    LIMIT ? OFFSET ?
  `,
    )
    .all(Number(limit), offset);

  const { total } = db.prepare("SELECT COUNT(*) as total FROM comments").get();

  res.json({ comments, total, page: Number(page), limit: Number(limit) });
});

router.put("/comments/:id/approve", authMiddleware, (req, res) => {
  const { id } = req.params;
  db.prepare("UPDATE comments SET is_approved = 1 WHERE id = ?").run(id);
  res.json({ message: "已通过" });
});

router.delete("/comments/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  db.prepare("DELETE FROM comments WHERE id = ?").run(id);
  res.json({ message: "删除成功" });
});

router.get("/stories/:id/media", authMiddleware, (req, res) => {
  const { id } = req.params;
  const media = db
    .prepare(
      `SELECT * FROM media_files WHERE story_id = ? ORDER BY sort_order ASC, id ASC`,
    )
    .all(id);
  res.json({ media });
});

router.post(
  "/stories/:id/media",
  authMiddleware,
  upload.array("files", 20),
  (req, res) => {
    try {
      const { id } = req.params;
      const story = db.prepare("SELECT id FROM stories WHERE id = ?").get(id);
      if (!story) {
        return res.status(404).json({ error: "故事不存在" });
      }

      const files = req.files || [];
      if (!files.length) {
        return res.status(400).json({ error: "没有上传文件" });
      }

      const existingCount = db
        .prepare(
          "SELECT COALESCE(MAX(sort_order), -1) as max_order FROM media_files WHERE story_id = ?",
        )
        .get(id).max_order;

      const getMediaType = (mimetype) => {
        if (mimetype.startsWith("image/")) return "image";
        if (mimetype.startsWith("audio/")) return "audio";
        if (mimetype.startsWith("video/")) return "video";
        return "other";
      };

      const mediaRecords = [];
      const stmt = db.prepare(`
      INSERT INTO media_files (story_id, type, url, filename, original_name, size, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

      files.forEach((file, index) => {
        const type = getMediaType(file.mimetype);
        const subDir =
          type === "image" ? "images" : type === "audio" ? "audio" : "video";
        const url = `/uploads/${subDir}/${file.filename}`;
        const info = stmt.run(
          Number(id),
          type,
          url,
          file.filename,
          file.originalname,
          file.size,
          "",
          existingCount + 1 + index,
        );
        mediaRecords.push({
          id: info.lastInsertRowid,
          story_id: Number(id),
          type,
          url,
          filename: file.filename,
          original_name: file.originalname,
          size: file.size,
          is_selected: 1,
          sort_order: existingCount + 1 + index,
        });
      });

      res.json({ media: mediaRecords, message: "上传成功" });
    } catch (err) {
      console.error("上传失败:", err);
      res.status(500).json({ error: err.message || "上传失败" });
    }
  },
);

router.put("/media/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  const { description, is_selected, sort_order } = req.body;

  const media = db.prepare("SELECT * FROM media_files WHERE id = ?").get(id);
  if (!media) {
    return res.status(404).json({ error: "素材不存在" });
  }

  db.prepare(
    `UPDATE media_files SET description = ?, is_selected = ?, sort_order = ? WHERE id = ?`,
  ).run(
    description ?? media.description,
    is_selected !== undefined ? (is_selected ? 1 : 0) : media.is_selected,
    sort_order ?? media.sort_order,
    id,
  );

  const updated = db.prepare("SELECT * FROM media_files WHERE id = ?").get(id);
  res.json(updated);
});

router.put("/stories/:id/media/batch-select", authMiddleware, (req, res) => {
  const { id } = req.params;
  const { selected_ids } = req.body;

  if (!Array.isArray(selected_ids)) {
    return res.status(400).json({ error: "参数格式错误" });
  }

  db.prepare("UPDATE media_files SET is_selected = 0 WHERE story_id = ?").run(
    id,
  );

  if (selected_ids.length > 0) {
    const placeholders = selected_ids.map(() => "?").join(",");
    db.prepare(
      `UPDATE media_files SET is_selected = 1 WHERE story_id = ? AND id IN (${placeholders})`,
    ).run(id, ...selected_ids);
  }

  const media = db
    .prepare(
      `SELECT * FROM media_files WHERE story_id = ? ORDER BY sort_order ASC, id ASC`,
    )
    .all(id);
  res.json({ media });
});

router.delete("/media/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  const media = db.prepare("SELECT * FROM media_files WHERE id = ?").get(id);
  if (!media) {
    return res.status(404).json({ error: "素材不存在" });
  }

  const fs = require("fs");
  const path = require("path");
  const filePath = path.join(__dirname, "..", "..", media.url);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (e) {
      console.error("删除文件失败:", e);
    }
  }

  db.prepare("DELETE FROM media_files WHERE id = ?").run(id);
  res.json({ message: "删除成功" });
});

router.put("/exhibitions/:id/organization", authMiddleware, (req, res) => {
  const { id } = req.params;
  const { organization_mode } = req.body;

  const validModes = ["list", "timeline", "map"];
  if (!validModes.includes(organization_mode)) {
    return res.status(400).json({ error: "无效的组织模式" });
  }

  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE id = ?")
    .get(id);
  if (!exhibition) {
    return res.status(404).json({ error: "展区不存在" });
  }

  db.prepare("UPDATE exhibitions SET organization_mode = ? WHERE id = ?").run(
    organization_mode,
    id,
  );
  const updated = db.prepare("SELECT * FROM exhibitions WHERE id = ?").get(id);
  res.json(updated);
});

router.put(
  "/exhibitions/:id/stories/:storyId/meta",
  authMiddleware,
  (req, res) => {
    const { id, storyId } = req.params;
    const { timeline_year, map_lat, map_lng, sort_order } = req.body;

    const record = db
      .prepare(
        "SELECT * FROM exhibition_stories WHERE exhibition_id = ? AND story_id = ?",
      )
      .get(id, storyId);

    if (!record) {
      return res.status(404).json({ error: "记录不存在" });
    }

    db.prepare(
      `UPDATE exhibition_stories SET timeline_year = ?, map_lat = ?, map_lng = ?, sort_order = ?
     WHERE exhibition_id = ? AND story_id = ?`,
    ).run(
      timeline_year ?? record.timeline_year,
      map_lat ?? record.map_lat,
      map_lng ?? record.map_lng,
      sort_order ?? record.sort_order,
      id,
      storyId,
    );

    const updated = db
      .prepare(
        "SELECT * FROM exhibition_stories WHERE exhibition_id = ? AND story_id = ?",
      )
      .get(id, storyId);
    res.json(updated);
  },
);

router.get("/exhibitions/:id/stories/meta", authMiddleware, (req, res) => {
  const { id } = req.params;
  const stories = db
    .prepare(
      `
    SELECT es.*, s.title, s.storyteller_name, s.origin_province, s.story_year
    FROM exhibition_stories es
    JOIN stories s ON es.story_id = s.id
    WHERE es.exhibition_id = ?
    ORDER BY es.sort_order ASC, es.id ASC
  `,
    )
    .all(id);
  res.json({ stories });
});

module.exports = router;
