const { db } = require("./db");

function seedData() {
  const storyCount = db
    .prepare("SELECT COUNT(*) as count FROM stories")
    .get().count;
  const exhibitionCount = db
    .prepare("SELECT COUNT(*) as count FROM exhibitions")
    .get().count;

  if (exhibitionCount > 0 && storyCount > 0) {
    console.log("种子数据已存在，跳过");
    return;
  }

  const exhibitions = [
    {
      name: "赣水悠悠·故乡记忆",
      slug: "hometown-memory",
      description: "来自江西的眷村长辈们，用乡音讲述故乡的山水、亲人与童年",
      intro_text:
        "赣江的水，流过南昌的滕王阁，流过赣州的古城墙，也流过每一个远离故土的人的心田。在台湾的眷村里，江西口音从未消散，故乡的记忆也从未褪色。",
      cover_color: "#8B5A2B",
      sort_order: 1,
      stories: [1, 2, 3],
    },
    {
      name: "眷村烟火·日常纪事",
      slug: "village-daily",
      description: "柴米油盐、邻里乡情，记录眷村里平凡却温暖的日常",
      intro_text:
        "竹篱笆、矮房子、大喇叭里的军号声、傍晚时分各家飘出的饭菜香……眷村的日常，是一代人共同的生活底色。",
      cover_color: "#3D5A45",
      sort_order: 2,
      stories: [2, 4, 5],
    },
    {
      name: "两岸情缘·家书往来",
      slug: "cross-strait-letters",
      description: "一封封家书，串联起两岸阻隔的血脉亲情",
      intro_text:
        "那一封封辗转香港、日本、美国的家书，是海峡两岸最深情的牵挂。字里行间，道不尽的是乡愁，说不完的是思念。",
      cover_color: "#A0522D",
      sort_order: 3,
      stories: [1, 3, 6],
    },
    {
      name: "乡味难忘·饮食记忆",
      slug: "food-memories",
      description: "江西味道在台湾眷村的传承与演变",
      intro_text:
        "米粉、瓦罐汤、三杯鸡……家乡的味道，是记忆最顽固的载体。在眷村的厨房里，江西口味与台湾食材相遇，变出了独特的滋味。",
      cover_color: "#B8860B",
      sort_order: 4,
      stories: [4, 5],
    },
  ];

  const stories = [
    {
      submission_number: "VS20240001",
      title: "赣江边的童年",
      storyteller_name: "王老先生",
      storyteller_age: 78,
      origin_province: "江西",
      origin_city: "南昌",
      village_location: "高雄",
      village_name: "黄埔新村",
      theme: "故乡记忆",
      content:
        "我是民国三十八年跟着父亲到台湾的，那时候才七岁。临走前母亲带着我在赣江边坐了一整夜，她说我们还会回来的。\n\n南昌的夏天真热啊，蝉鸣从早到晚不停歇。我小时候最爱的就是去赣江边摸鱼虾，晒得全身黝黑。外婆总是站在巷子口喊我回家吃饭，她做的米粉蒸肉，那味道我一辈子都忘不了。\n\n到了台湾之后，住进了高雄的黄埔新村。村里都是江西人，乡音未改，习俗也保留着。每年过年，家家户户还是会做腊肉、做年糕，仿佛把整个江西都搬来了。\n\n后来两岸开放探亲，我第一次回去是1988年。站在赣江边，江水还是那样流着，可外婆已经不在了。我在江边坐了很久，哭了很久。",
      research_notes:
        "黄埔新村位于高雄市凤山区，是高雄地区规模较大的眷村之一，居民多为陆军眷属。",
      status: "exhibited",
      submitter_name: "王建国",
      submitter_contact: "wang@example.com",
      views: 1256,
      likes: 89,
      published_at: "2024-01-15 10:30:00",
    },
    {
      submission_number: "VS20240002",
      title: "竹篱笆里的百家饭",
      storyteller_name: "李奶奶",
      storyteller_age: 82,
      origin_province: "江西",
      origin_city: "赣州",
      village_location: "台中",
      village_name: "建国一村",
      theme: "日常纪事",
      content:
        "我们家是民国三十九年搬到台中的建国一村的。那时候村子刚建好，一排排的平房，竹篱笆围着，邻里之间几乎没有秘密。\n\n那时候日子苦，大家都不富裕，但邻里之间特别亲。张家包了饺子，一定会端一碗过来；李家蒸了馒头，也少不了我们的份。我是吃百家饭长大的，整个村子的长辈都是我的亲人。\n\n我印象最深的是傍晚时分，大喇叭里播着军号，各家各户的烟囱都冒着烟。孩子们在巷子里追跑打闹，大人们坐在门口择菜聊天。谁家的孩子哭了，隔壁的阿姨就会出来哄；谁家大人不在家，孩子就直接去邻居家吃饭。\n\n现在眷村改建了，老邻居们也散了。但我还是常常想起那个竹篱笆围起来的小世界，那是我心中最温暖的地方。",
      research_notes:
        "建国一村位于台中市南屯区，是中部地区典型的陆军眷村，居民多来自江西、湖南等地。",
      status: "exhibited",
      submitter_name: "李美玲",
      submitter_contact: "lee@example.com",
      views: 2341,
      likes: 156,
      published_at: "2024-01-20 14:00:00",
    },
    {
      submission_number: "VS20240003",
      title: "三十年的家书",
      storyteller_name: "张先生",
      storyteller_age: 75,
      origin_province: "江西",
      origin_city: "吉安",
      village_location: "台北",
      village_name: "宪光新村",
      theme: "两岸情缘",
      content:
        '1949年我跟着叔叔到台湾的时候，才五岁。那时候不知道这一去就是四十年。\n\n刚到台湾那些年，我们和家里完全断了联系。母亲不知道我们是死是活，我们也不知道家里怎么样了。直到七十年代末，才通过香港的亲戚辗转联系上。\n\n第一次收到家里的来信，是母亲托人写的。信纸上泪痕斑斑，字写得歪歪扭扭。母亲说，她每天都站在村口的老樟树下等，等着我们回去。那封信我看了一遍又一遍，每看一次都哭一次。\n\n从那以后，我们就开始通信。信要经过香港转，有时候一个月才能到一封。每次收到信，都像过节一样。母亲的信，我都整整齐齐地收在一个铁盒子里，攒了满满一盒子，有上百封。\n\n1987年开放探亲，我第一时间就报名了。回到家的时候，母亲已经快八十岁了，眼睛也花了。她摸着我的脸，一遍遍地说："回来了就好，回来了就好。"\n\n现在母亲已经不在了，但那些家书我还留着。那是我们母子之间，跨越三十年的牵挂。',
      research_notes:
        "宪光新村位于台北市中正区，是台北市中心少有的眷村聚落，居民多为宪兵眷属。",
      status: "exhibited",
      submitter_name: "张文华",
      submitter_contact: "chang@example.com",
      views: 3567,
      likes: 234,
      published_at: "2024-02-01 09:00:00",
    },
    {
      submission_number: "VS20240004",
      title: "瓦罐汤的味道",
      storyteller_name: "陈阿姨",
      storyteller_age: 68,
      origin_province: "江西",
      origin_city: "南昌",
      village_location: "高雄",
      village_name: "妇联一村",
      theme: "饮食记忆",
      content:
        '我是在眷村出生的，是所谓的"眷村第二代"。虽然生在台湾、长在台湾，但家里的饭桌，永远是江西味道。\n\n我母亲是南昌人，最会煲汤。她有好几个小瓦罐，每天晚饭后就把材料放进去，用文火慢慢炖，第二天早上就能喝到鲜美的汤。瓦罐汤的香味，是我每天清晨醒来闻到的第一个味道。\n\n母亲说，江西人爱喝汤，饭前喝汤，是祖祖辈辈传下来的习惯。排骨汤、鸡汤、肉饼汤……每一样她都会做。那时候物资紧张，母亲总能想办法变出美味的汤来。\n\n后来我嫁人了，也学着母亲的样子煲汤。可总觉得差那么一点味道。母亲说，不是汤的味道变了，是喝汤的心境不一样了。\n\n母亲走了之后，我把她那几个瓦罐珍藏着。有时候想她了，就拿出来煲一锅汤，仿佛母亲还在身边。原来，味道也是一种记忆，是可以传承的。',
      research_notes:
        "妇联一村位于高雄市左营区，是海军眷属聚居的眷村，以江西、浙江籍居民较多。",
      status: "exhibited",
      submitter_name: "陈淑芬",
      submitter_contact: "chen@example.com",
      views: 1890,
      likes: 128,
      published_at: "2024-02-10 11:00:00",
    },
    {
      submission_number: "VS20240005",
      title: "村口的老樟树",
      storyteller_name: "刘老先生",
      storyteller_age: 85,
      origin_province: "江西",
      origin_city: "上饶",
      village_location: "台南",
      village_name: "复兴新村",
      theme: "故乡记忆",
      content:
        "我老家在江西上饶的一个村子里，村口有一棵大樟树，据说有几百年了。小时候我常在树下玩，听老人们讲故事。\n\n民国三十八年，我十八岁，跟着部队走的时候，特意在老樟树下站了一会儿。那时候没想到，再回来已经是四十多年后了。\n\n在台湾的日子里，我常常梦见那棵老樟树。梦里我还是个孩子，在树下跑啊跑，母亲在远处喊我回家。\n\n1990年，我终于回到了老家。村子变化很大，盖了很多新房子，但村口的老樟树还在，还是那样枝繁叶茂。我抱着树干，哭了很久。树在，家就在。\n\n树下坐着几个老人，我一个都不认识了。问起我母亲，他们说早就不在了。我在母亲的坟前烧了纸，磕了头。娘，儿子回来了，你知道吗？\n\n现在我每年都要回去一次，看看老樟树，看看母亲的坟。我老了，走不动了，但只要还能动，我就要回去。那是我的根啊。",
      research_notes:
        "复兴新村位于台南市东区，是台南地区历史较悠久的眷村之一。",
      status: "exhibited",
      submitter_name: "刘志强",
      submitter_contact: "liu@example.com",
      views: 2100,
      likes: 175,
      published_at: "2024-02-20 16:00:00",
    },
    {
      submission_number: "VS20240006",
      title: "等待的月光",
      storyteller_name: "赵奶奶",
      storyteller_age: 90,
      origin_province: "江西",
      origin_city: "抚州",
      village_location: "新北",
      village_name: "忠贞新村",
      theme: "两岸情缘",
      content:
        "我十九岁嫁给我先生，二十岁他就去了台湾。那时候说好了，等局势稳定了就接我过去。可谁知道，这一等就是四十年。\n\n刚开始还有信来，后来就断了。村里人都说他不会回来了，让我改嫁。可我不信，我总觉得他会回来的。每天晚上，我都坐在门口的石阶上，看着月亮。月亮照得到他，也照得到我。\n\n四十年啊，我一个人拉扯着孩子，伺候着公婆。日子难的时候，我就看看月亮，想想他说过的话。他说，等打完仗就回来陪我，陪我看一辈子月亮。\n\n1989年，他终于回来了。站在我面前，我都不敢认。头发白了，背也驼了，可眼睛还是那样，笑起来弯弯的。\n\n他说，他在台湾也没再娶，一个人过了四十年。他也常常看月亮，想着家里的我。\n\n我们团聚的时候，都已经是老人了。可那又怎么样呢？我们还有十年、二十年，可以一起看月亮。",
      research_notes:
        "忠贞新村位于新北市中和区，是早期军人眷属集中安置的聚落。",
      status: "exhibited",
      submitter_name: "赵秀兰",
      submitter_contact: "zhao@example.com",
      views: 4521,
      likes: 312,
      published_at: "2024-03-01 08:00:00",
    },
  ];

  const comments = [
    {
      story_id: 1,
      author_name: "游客001",
      content: "看哭了，故乡的记忆永远不会褪色。",
    },
    {
      story_id: 1,
      author_name: "南昌人在台北",
      content: "我也是南昌人，现在在台北。赣江的水，永远流淌在我们心中。",
    },
    {
      story_id: 3,
      author_name: "家书收藏家",
      content: "那些家书太珍贵了，是历史的见证。",
    },
    {
      story_id: 6,
      author_name: "月下老人",
      content: "四十年的等待，太不容易了。幸好结局是团圆的。",
    },
    {
      story_id: 6,
      author_name: "感动的读者",
      content: "月亮作证，这才是真正的爱情。",
    },
  ];

  const insertStory = db.prepare(`
    INSERT INTO stories (submission_number, title, storyteller_name, storyteller_age,
      origin_province, origin_city, village_location, village_name, theme, content,
      research_notes, status, submitter_name, submitter_contact, views, likes, published_at)
    VALUES (@submission_number, @title, @storyteller_name, @storyteller_age,
      @origin_province, @origin_city, @village_location, @village_name, @theme, @content,
      @research_notes, @status, @submitter_name, @submitter_contact, @views, @likes, @published_at)
  `);

  const insertExhibition = db.prepare(`
    INSERT INTO exhibitions (name, slug, description, intro_text, cover_color, sort_order)
    VALUES (@name, @slug, @description, @intro_text, @cover_color, @sort_order)
  `);

  const insertExhibitionStory = db.prepare(`
    INSERT INTO exhibition_stories (exhibition_id, story_id, sort_order)
    VALUES (?, ?, ?)
  `);

  const insertComment = db.prepare(`
    INSERT INTO comments (story_id, author_name, content)
    VALUES (@story_id, @author_name, @content)
  `);

  const tx = db.transaction(() => {
    stories.forEach((story) => {
      insertStory.run(story);
    });

    exhibitions.forEach((exhibition, idx) => {
      const info = insertExhibition.run(exhibition);
      const exhibitionId = info.lastInsertRowid;
      exhibition.stories.forEach((storyId, order) => {
        insertExhibitionStory.run(exhibitionId, storyId, order);
      });
    });

    comments.forEach((comment) => {
      insertComment.run(comment);
    });
  });

  tx();
  console.log("种子数据植入完成！");
  console.log(`- 口述故事: ${stories.length} 篇`);
  console.log(`- 主题展区: ${exhibitions.length} 个`);
  console.log(`- 留言: ${comments.length} 条`);
}

module.exports = { seedData };
