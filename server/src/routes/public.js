const express = require("express");
const { db } = require("../db");
const { upload } = require("../middleware/upload");
const router = express.Router();

function generateSubmissionNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const random = Math.floor(Math.random() * 9000 + 1000);
  return `VS${year}${random}`;
}

function getMediaType(mimetype) {
  if (mimetype.startsWith("image/")) return "image";
  if (mimetype.startsWith("audio/")) return "audio";
  if (mimetype.startsWith("video/")) return "video";
  return "other";
}

router.get("/stories", (req, res) => {
  const {
    origin_province,
    theme,
    exhibition_id,
    sort = "newest",
    page = 1,
    limit = 12,
  } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = "WHERE status = 'exhibited'";
  const params = {};

  if (origin_province) {
    whereClause += " AND origin_province = @origin_province";
    params.origin_province = origin_province;
  }
  if (theme) {
    whereClause += " AND theme = @theme";
    params.theme = theme;
  }
  if (exhibition_id) {
    whereClause +=
      " AND id IN (SELECT story_id FROM exhibition_stories WHERE exhibition_id = @exhibition_id)";
    params.exhibition_id = exhibition_id;
  }

  let orderBy = "ORDER BY published_at DESC";
  if (sort === "popular") {
    orderBy = "ORDER BY views DESC";
  } else if (sort === "liked") {
    orderBy = "ORDER BY likes DESC";
  }

  const countStmt = db.prepare(
    `SELECT COUNT(*) as total FROM stories ${whereClause}`,
  );
  const { total } = countStmt.get(params);

  const stmt = db.prepare(`
    SELECT id, submission_number, title, storyteller_name, origin_province, origin_city,
           village_location, village_name, theme, content, views, likes, published_at
    FROM stories
    ${whereClause}
    ${orderBy}
    LIMIT @limit OFFSET @offset
  `);

  const stories = stmt.all({ ...params, limit: Number(limit), offset });

  stories.forEach((story) => {
    story.content = story.content
      ? story.content.substring(0, 150) + "..."
      : "";
  });

  res.json({ stories, total, page: Number(page), limit: Number(limit) });
});

router.get("/stories/:id", (req, res) => {
  const { id } = req.params;

  const story = db
    .prepare(
      `
    SELECT s.*,
      (SELECT COUNT(*) FROM comments WHERE story_id = s.id AND is_approved = 1) as comment_count
    FROM stories s
    WHERE s.id = ?
  `,
    )
    .get(id);

  if (!story) {
    return res.status(404).json({ error: "故事不存在" });
  }

  if (story.status !== "exhibited") {
    return res.status(404).json({ error: "故事不存在" });
  }

  db.prepare("UPDATE stories SET views = views + 1 WHERE id = ?").run(id);
  story.views += 1;

  const exhibitions = db
    .prepare(
      `
    SELECT e.id, e.name, e.slug, e.organization_mode
    FROM exhibitions e
    JOIN exhibition_stories es ON e.id = es.exhibition_id
    WHERE es.story_id = ? AND e.is_active = 1
  `,
    )
    .all(id);

  story.exhibitions = exhibitions;

  const media = db
    .prepare(
      `SELECT * FROM media_files WHERE story_id = ? AND is_selected = 1 ORDER BY sort_order ASC, id ASC`,
    )
    .all(id);
  story.media = media;

  res.json(story);
});

router.post("/stories", (req, res) => {
  const {
    title,
    storyteller_name,
    storyteller_age,
    origin_province,
    origin_city,
    village_location,
    village_name,
    theme,
    story_year,
    content,
    submitter_name,
    submitter_contact,
    media_ids,
  } = req.body;

  if (
    !title ||
    !storyteller_name ||
    !origin_province ||
    !village_location ||
    !content
  ) {
    return res.status(400).json({ error: "请填写所有必填项" });
  }

  let submissionNumber;
  let attempts = 0;
  do {
    submissionNumber = generateSubmissionNumber();
    const existing = db
      .prepare("SELECT id FROM stories WHERE submission_number = ?")
      .get(submissionNumber);
    if (!existing) break;
    attempts++;
  } while (attempts < 10);

  const stmt = db.prepare(`
    INSERT INTO stories (submission_number, title, storyteller_name, storyteller_age,
      origin_province, origin_city, village_location, village_name, theme, story_year, content,
      status, submitter_name, submitter_contact)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
  `);

  const info = stmt.run(
    submissionNumber,
    title,
    storyteller_name,
    storyteller_age || null,
    origin_province,
    origin_city || null,
    village_location,
    village_name || null,
    theme || null,
    story_year || null,
    content,
    submitter_name || null,
    submitter_contact || null,
  );

  const storyId = info.lastInsertRowid;

  if (Array.isArray(media_ids) && media_ids.length > 0) {
    const updateStmt = db.prepare(
      "UPDATE media_files SET story_id = ? WHERE id = ? AND story_id = 0",
    );
    const tx = db.transaction(() => {
      media_ids.forEach((mid) => {
        updateStmt.run(storyId, Number(mid));
      });
    });
    tx();
  }

  res.json({
    id: storyId,
    submission_number: submissionNumber,
    message: "投稿成功！请记住投稿编号，可用于查询审核状态",
  });
});

router.get("/stories/by-number/:number", (req, res) => {
  const { number } = req.params;
  const story = db
    .prepare(
      `
    SELECT id, submission_number, title, status, created_at
    FROM stories
    WHERE submission_number = ?
  `,
    )
    .get(number);

  if (!story) {
    return res.status(404).json({ error: "未找到该投稿" });
  }

  res.json(story);
});

router.post("/stories/:id/like", (req, res) => {
  const { id } = req.params;
  const story = db
    .prepare("SELECT id FROM stories WHERE id = ? AND status = 'exhibited'")
    .get(id);

  if (!story) {
    return res.status(404).json({ error: "故事不存在" });
  }

  db.prepare("UPDATE stories SET likes = likes + 1 WHERE id = ?").run(id);
  const updated = db.prepare("SELECT likes FROM stories WHERE id = ?").get(id);

  res.json({ likes: updated.likes });
});

router.get("/exhibitions", (req, res) => {
  const exhibitions = db
    .prepare(
      `
    SELECT e.*,
      (SELECT COUNT(*) FROM exhibition_stories es 
       JOIN stories s ON es.story_id = s.id 
       WHERE es.exhibition_id = e.id AND s.status = 'exhibited') as story_count
    FROM exhibitions e
    WHERE e.is_active = 1
    ORDER BY e.sort_order ASC, e.id ASC
  `,
    )
    .all();

  res.json({ exhibitions });
});

router.get("/exhibitions/:slug", (req, res) => {
  const { slug } = req.params;
  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE slug = ? AND is_active = 1")
    .get(slug);

  if (!exhibition) {
    return res.status(404).json({ error: "展区不存在" });
  }

  const stories = db
    .prepare(
      `
    SELECT s.id, s.title, s.storyteller_name, s.origin_province, s.theme,
           s.content, s.views, s.likes, s.published_at, s.story_year,
           es.timeline_year,
           (SELECT COUNT(*) FROM media_files mf WHERE mf.story_id = s.id AND mf.is_selected = 1) as media_count
    FROM stories s
    JOIN exhibition_stories es ON s.id = es.story_id
    WHERE es.exhibition_id = ? AND s.status = 'exhibited'
    ORDER BY es.sort_order ASC, es.id ASC
  `,
    )
    .all(exhibition.id);

  stories.forEach((story) => {
    story.content = story.content
      ? story.content.substring(0, 120) + "..."
      : "";
  });

  exhibition.stories = stories;
  res.json(exhibition);
});

router.get("/comments/:storyId", (req, res) => {
  const { storyId } = req.params;
  const { page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  const story = db
    .prepare("SELECT id FROM stories WHERE id = ? AND status = 'exhibited'")
    .get(storyId);
  if (!story) {
    return res.status(404).json({ error: "故事不存在" });
  }

  const comments = db
    .prepare(
      `
    SELECT id, author_name, content, created_at
    FROM comments
    WHERE story_id = ? AND is_approved = 1
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `,
    )
    .all(storyId, Number(limit), offset);

  const { total } = db
    .prepare(
      `
    SELECT COUNT(*) as total FROM comments WHERE story_id = ? AND is_approved = 1
  `,
    )
    .get(storyId);

  res.json({ comments, total });
});

router.post("/comments/:storyId", (req, res) => {
  const { storyId } = req.params;
  const { author_name, content } = req.body;

  if (!author_name || !content) {
    return res.status(400).json({ error: "请填写昵称和留言内容" });
  }

  const story = db
    .prepare("SELECT id FROM stories WHERE id = ? AND status = 'exhibited'")
    .get(storyId);
  if (!story) {
    return res.status(404).json({ error: "故事不存在" });
  }

  const info = db
    .prepare(
      `
    INSERT INTO comments (story_id, author_name, content, is_approved)
    VALUES (?, ?, ?, 1)
  `,
    )
    .run(storyId, author_name, content);

  const comment = db
    .prepare(
      "SELECT id, author_name, content, created_at FROM comments WHERE id = ?",
    )
    .get(info.lastInsertRowid);

  res.json(comment);
});

router.get("/stats/overview", (req, res) => {
  const totalStories = db
    .prepare("SELECT COUNT(*) as count FROM stories WHERE status = 'exhibited'")
    .get().count;
  const totalExhibitions = db
    .prepare("SELECT COUNT(*) as count FROM exhibitions WHERE is_active = 1")
    .get().count;
  const totalSubmissions = db
    .prepare("SELECT COUNT(*) as count FROM stories")
    .get().count;
  const totalViews = db
    .prepare(
      "SELECT COALESCE(SUM(views), 0) as total FROM stories WHERE status = 'exhibited'",
    )
    .get().total;

  res.json({
    total_stories: totalStories,
    total_exhibitions: totalExhibitions,
    total_submissions: totalSubmissions,
    total_views: totalViews,
  });
});

router.get("/stats/by-province", (req, res) => {
  const data = db
    .prepare(
      `
    SELECT origin_province as province,
      COUNT(*) as total_count,
      SUM(CASE WHEN status = 'exhibited' THEN 1 ELSE 0 END) as exhibited_count,
      COALESCE(SUM(views), 0) as total_views
    FROM stories
    WHERE status = 'exhibited'
    GROUP BY origin_province
    ORDER BY total_count DESC
  `,
    )
    .all();

  data.forEach((item) => {
    item.exhibition_rate = 100;
  });

  res.json({ data });
});

router.get("/stats/by-theme", (req, res) => {
  const data = db
    .prepare(
      `
    SELECT theme,
      COUNT(*) as total_count,
      SUM(CASE WHEN status = 'exhibited' THEN 1 ELSE 0 END) as exhibited_count,
      COALESCE(SUM(views), 0) as total_views
    FROM stories
    WHERE status = 'exhibited' AND theme IS NOT NULL AND theme != ''
    GROUP BY theme
    ORDER BY total_count DESC
  `,
    )
    .all();

  data.forEach((item) => {
    item.exhibition_rate = 100;
  });

  res.json({ data });
});

router.post("/media/upload", upload.array("files", 20), (req, res) => {
  try {
    const { story_id } = req.body;
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({ error: "没有上传文件" });
    }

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
        story_id ? Number(story_id) : 0,
        type,
        url,
        file.filename,
        file.originalname,
        file.size,
        "",
        index,
      );
      mediaRecords.push({
        id: info.lastInsertRowid,
        story_id: story_id ? Number(story_id) : 0,
        type,
        url,
        filename: file.filename,
        original_name: file.originalname,
        size: file.size,
        is_selected: 1,
        sort_order: index,
      });
    });

    res.json({ media: mediaRecords, message: "上传成功" });
  } catch (err) {
    console.error("上传失败:", err);
    res.status(500).json({ error: err.message || "上传失败" });
  }
});

router.post("/stories/:id/media", upload.array("files", 20), (req, res) => {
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
});

router.get("/stories/:id/media", (req, res) => {
  const { id } = req.params;
  const onlySelected = req.query.selected === "1";

  const story = db
    .prepare("SELECT id FROM stories WHERE id = ? AND status = 'exhibited'")
    .get(id);
  if (!story) {
    return res.status(404).json({ error: "故事不存在" });
  }

  let whereClause = "WHERE story_id = ?";
  const params = [id];
  if (onlySelected) {
    whereClause += " AND is_selected = 1";
  }

  const media = db
    .prepare(
      `SELECT * FROM media_files ${whereClause} ORDER BY sort_order ASC, id ASC`,
    )
    .all(...params);

  res.json({ media });
});

router.get("/exhibitions/:slug/timeline", (req, res) => {
  const { slug } = req.params;
  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE slug = ? AND is_active = 1")
    .get(slug);

  if (!exhibition) {
    return res.status(404).json({ error: "展区不存在" });
  }

  const stories = db
    .prepare(
      `
    SELECT s.id, s.title, s.storyteller_name, s.origin_province, s.theme,
           s.content, s.views, s.likes, s.published_at, s.story_year,
           es.timeline_year, es.sort_order,
           (SELECT COUNT(*) FROM media_files mf WHERE mf.story_id = s.id AND mf.is_selected = 1) as media_count
    FROM stories s
    JOIN exhibition_stories es ON s.id = es.story_id
    WHERE es.exhibition_id = ? AND s.status = 'exhibited'
    ORDER BY es.timeline_year ASC, s.story_year ASC, es.sort_order ASC
  `,
    )
    .all(exhibition.id);

  stories.forEach((story) => {
    story.content = story.content
      ? story.content.substring(0, 120) + "..."
      : "";
  });

  const yearMap = {};
  stories.forEach((story) => {
    const y = story.timeline_year || story.story_year;
    const key = y ? String(y) : "未分年代";
    if (!yearMap[key]) yearMap[key] = [];
    yearMap[key].push(story);
  });

  const yearKeys = Object.keys(yearMap).sort((a, b) => {
    if (a === "未分年代") return 1;
    if (b === "未分年代") return -1;
    return Number(a) - Number(b);
  });

  const year_groups = yearKeys.map((k) => ({
    year: k === "未分年代" ? null : Number(k),
    label: k === "未分年代" ? "年代待定" : `${k}年代`,
    stories: yearMap[k],
    count: yearMap[k].length,
  }));

  res.json({
    exhibition: {
      id: exhibition.id,
      name: exhibition.name,
      description: exhibition.description,
      intro_text: exhibition.intro_text,
    },
    year_groups,
    stories,
  });
});

router.get("/exhibitions/:slug/map", (req, res) => {
  const { slug } = req.params;
  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE slug = ? AND is_active = 1")
    .get(slug);

  if (!exhibition) {
    return res.status(404).json({ error: "展区不存在" });
  }

  const stories = db
    .prepare(
      `
    SELECT s.id, s.title, s.storyteller_name, s.origin_province, s.origin_city,
           s.village_location, s.village_name, s.theme, s.content, s.views, s.likes,
           es.map_lat, es.map_lng, es.sort_order,
           (SELECT COUNT(*) FROM media_files mf WHERE mf.story_id = s.id AND mf.is_selected = 1) as media_count
    FROM stories s
    JOIN exhibition_stories es ON s.id = es.story_id
    WHERE es.exhibition_id = ? AND s.status = 'exhibited'
    ORDER BY es.sort_order ASC
  `,
    )
    .all(exhibition.id);

  stories.forEach((story) => {
    story.content = story.content
      ? story.content.substring(0, 100) + "..."
      : "";
  });

  const provinceMap = {};
  stories.forEach((story) => {
    const key = story.origin_province || "未填写原籍";
    if (!provinceMap[key]) provinceMap[key] = [];
    provinceMap[key].push(story);
  });

  const provinceKeys = Object.keys(provinceMap).sort((a, b) => {
    if (a === "未填写原籍") return 1;
    if (b === "未填写原籍") return -1;
    return a.localeCompare(b, "zh-CN");
  });

  const province_groups = provinceKeys.map((k) => ({
    province: k === "未填写原籍" ? null : k,
    label: k,
    stories: provinceMap[k],
    count: provinceMap[k].length,
  }));

  res.json({
    exhibition: {
      id: exhibition.id,
      name: exhibition.name,
      description: exhibition.description,
    },
    province_groups,
    stories,
  });
});

router.get("/guided-tour", (req, res) => {
  const exhibitions = db
    .prepare(
      `
    SELECT e.*,
      (SELECT COUNT(*) FROM exhibition_stories es 
       JOIN stories s ON es.story_id = s.id 
       WHERE es.exhibition_id = e.id AND s.status = 'exhibited') as story_count
    FROM exhibitions e
    WHERE e.is_active = 1
    ORDER BY e.sort_order ASC, e.id ASC
    LIMIT 6
  `,
    )
    .all();

  const firstStoryStmt = db.prepare(
    `
    SELECT s.id, s.title, s.storyteller_name
    FROM stories s
    JOIN exhibition_stories es ON s.id = es.story_id
    WHERE es.exhibition_id = ? AND s.status = 'exhibited'
    ORDER BY es.sort_order ASC, es.id ASC
    LIMIT 1
  `,
  );

  const featured_exhibitions = exhibitions.map((ex) => {
    const first = firstStoryStmt.get(ex.id) || null;
    return {
      id: ex.id,
      slug: ex.slug,
      name: ex.name,
      description: ex.description,
      cover_color: ex.cover_color,
      organization_mode: ex.organization_mode || "list",
      story_count: ex.story_count,
      first_story: first,
    };
  });

  const fresh_stories = db
    .prepare(
      `
    SELECT s.id, s.title, s.storyteller_name, s.origin_province, s.theme,
           s.content, s.views, s.likes, s.published_at, s.story_year,
           (SELECT COUNT(*) FROM media_files mf WHERE mf.story_id = s.id AND mf.is_selected = 1) as media_count
    FROM stories s
    WHERE s.status = 'exhibited'
    ORDER BY s.published_at DESC
    LIMIT 12
  `,
    )
    .all();

  fresh_stories.forEach((story) => {
    story.content = story.content
      ? story.content.substring(0, 100) + "..."
      : "";
  });

  res.json({
    featured_exhibitions,
    fresh_stories,
  });
});

router.get("/exhibitions/:slug/story-sequence", (req, res) => {
  const { slug } = req.params;
  const exhibition = db
    .prepare("SELECT * FROM exhibitions WHERE slug = ? AND is_active = 1")
    .get(slug);

  if (!exhibition) {
    return res.status(404).json({ error: "展区不存在" });
  }

  let orderClause = "ORDER BY es.sort_order ASC, es.id ASC";
  if (exhibition.organization_mode === "timeline") {
    orderClause =
      "ORDER BY es.timeline_year ASC, s.story_year ASC, es.sort_order ASC";
  }

  const stories = db
    .prepare(
      `
    SELECT s.id, s.title, s.storyteller_name
    FROM stories s
    JOIN exhibition_stories es ON s.id = es.story_id
    WHERE es.exhibition_id = ? AND s.status = 'exhibited'
    ${orderClause}
  `,
    )
    .all(exhibition.id);

  res.json({
    exhibition: {
      id: exhibition.id,
      name: exhibition.name,
      organization_mode: exhibition.organization_mode,
    },
    sequence: stories,
  });
});

module.exports = router;
