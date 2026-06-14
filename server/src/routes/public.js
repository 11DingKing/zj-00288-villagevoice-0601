const express = require("express");
const { db } = require("../db");
const router = express.Router();

function generateSubmissionNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const random = Math.floor(Math.random() * 9000 + 1000);
  return `VS${year}${random}`;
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
    SELECT e.id, e.name, e.slug
    FROM exhibitions e
    JOIN exhibition_stories es ON e.id = es.exhibition_id
    WHERE es.story_id = ? AND e.is_active = 1
  `,
    )
    .all(id);

  story.exhibitions = exhibitions;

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
    content,
    submitter_name,
    submitter_contact,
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
      origin_province, origin_city, village_location, village_name, theme, content,
      status, submitter_name, submitter_contact)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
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
    content,
    submitter_name || null,
    submitter_contact || null,
  );

  res.json({
    id: info.lastInsertRowid,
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
  const story = db.prepare("SELECT id FROM stories WHERE id = ?").get(id);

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
      (SELECT COUNT(*) FROM exhibition_stories WHERE exhibition_id = e.id) as story_count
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
           s.content, s.views, s.likes, s.published_at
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
    .prepare("SELECT COALESCE(SUM(views), 0) as total FROM stories")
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

router.get("/stats/by-theme", (req, res) => {
  const data = db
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

module.exports = router;
