/* 日语学习 App 的内容数据
 * KANA：五十音（平假名 + 片假名）
 * WORDS：旅行向常用词（零基础起步）
 * 说明：id 用来存学习进度，改 id 会丢进度，不要随便动。
 */

window.KANA = [
  { r: "あ", k: "ア", romaji: "a", row: "あ行" },
  { r: "い", k: "イ", romaji: "i", row: "あ行" },
  { r: "う", k: "ウ", romaji: "u", row: "あ行" },
  { r: "え", k: "エ", romaji: "e", row: "あ行" },
  { r: "お", k: "オ", romaji: "o", row: "あ行" },

  { r: "か", k: "カ", romaji: "ka", row: "か行" },
  { r: "き", k: "キ", romaji: "ki", row: "か行" },
  { r: "く", k: "ク", romaji: "ku", row: "か行" },
  { r: "け", k: "ケ", romaji: "ke", row: "か行" },
  { r: "こ", k: "コ", romaji: "ko", row: "か行" },

  { r: "さ", k: "サ", romaji: "sa", row: "さ行" },
  { r: "し", k: "シ", romaji: "shi", row: "さ行" },
  { r: "す", k: "ス", romaji: "su", row: "さ行" },
  { r: "せ", k: "セ", romaji: "se", row: "さ行" },
  { r: "そ", k: "ソ", romaji: "so", row: "さ行" },

  { r: "た", k: "タ", romaji: "ta", row: "た行" },
  { r: "ち", k: "チ", romaji: "chi", row: "た行" },
  { r: "つ", k: "ツ", romaji: "tsu", row: "た行" },
  { r: "て", k: "テ", romaji: "te", row: "た行" },
  { r: "と", k: "ト", romaji: "to", row: "た行" },

  { r: "な", k: "ナ", romaji: "na", row: "な行" },
  { r: "に", k: "ニ", romaji: "ni", row: "な行" },
  { r: "ぬ", k: "ヌ", romaji: "nu", row: "な行" },
  { r: "ね", k: "ネ", romaji: "ne", row: "な行" },
  { r: "の", k: "ノ", romaji: "no", row: "な行" },

  { r: "は", k: "ハ", romaji: "ha", row: "は行" },
  { r: "ひ", k: "ヒ", romaji: "hi", row: "は行" },
  { r: "ふ", k: "フ", romaji: "fu", row: "は行" },
  { r: "へ", k: "ヘ", romaji: "he", row: "は行" },
  { r: "ほ", k: "ホ", romaji: "ho", row: "は行" },

  { r: "ま", k: "マ", romaji: "ma", row: "ま行" },
  { r: "み", k: "ミ", romaji: "mi", row: "ま行" },
  { r: "む", k: "ム", romaji: "mu", row: "ま行" },
  { r: "め", k: "メ", romaji: "me", row: "ま行" },
  { r: "も", k: "モ", romaji: "mo", row: "ま行" },

  { r: "や", k: "ヤ", romaji: "ya", row: "や行" },
  { r: "ゆ", k: "ユ", romaji: "yu", row: "や行" },
  { r: "よ", k: "ヨ", romaji: "yo", row: "や行" },

  { r: "ら", k: "ラ", romaji: "ra", row: "ら行" },
  { r: "り", k: "リ", romaji: "ri", row: "ら行" },
  { r: "る", k: "ル", romaji: "ru", row: "ら行" },
  { r: "れ", k: "レ", romaji: "re", row: "ら行" },
  { r: "ろ", k: "ロ", romaji: "ro", row: "ら行" },

  { r: "わ", k: "ワ", romaji: "wa", row: "わ行" },
  { r: "を", k: "ヲ", romaji: "wo", row: "わ行" },
  { r: "ん", k: "ン", romaji: "n", row: "わ行" },
];

window.WORDS = [
  // 交通
  { id: "w_eki", jp: "駅", kana: "えき", romaji: "eki", zh: "车站", cat: "交通" },
  { id: "w_densha", jp: "電車", kana: "でんしゃ", romaji: "densha", zh: "电车", cat: "交通" },
  { id: "w_kippu", jp: "切符", kana: "きっぷ", romaji: "kippu", zh: "车票", cat: "交通" },
  { id: "w_kuukou", jp: "空港", kana: "くうこう", romaji: "kuukou", zh: "机场", cat: "交通" },
  { id: "w_hikouki", jp: "飛行機", kana: "ひこうき", romaji: "hikouki", zh: "飞机", cat: "交通" },
  { id: "w_basu", jp: "バス", kana: "バス", romaji: "basu", zh: "公交车", cat: "交通" },
  { id: "w_takushii", jp: "タクシー", kana: "タクシー", romaji: "takushii", zh: "出租车", cat: "交通" },
  { id: "w_jikoku", jp: "時刻表", kana: "じこくひょう", romaji: "jikokuhyou", zh: "时刻表", cat: "交通" },
  { id: "w_norikae", jp: "乗り換え", kana: "のりかえ", romaji: "norikae", zh: "换乘", cat: "交通" },
  { id: "w_deguchi", jp: "出口", kana: "でぐち", romaji: "deguchi", zh: "出口", cat: "交通" },
  { id: "w_iriguchi", jp: "入口", kana: "いりぐち", romaji: "iriguchi", zh: "入口", cat: "交通" },
  { id: "w_shinkansen", jp: "新幹線", kana: "しんかんせん", romaji: "shinkansen", zh: "新干线", cat: "交通" },

  // 餐饮
  { id: "w_resutoran", jp: "レストラン", kana: "レストラン", romaji: "resutoran", zh: "餐厅", cat: "餐饮" },
  { id: "w_menyuu", jp: "メニュー", kana: "メニュー", romaji: "menyuu", zh: "菜单", cat: "餐饮" },
  { id: "w_mizu", jp: "水", kana: "みず", romaji: "mizu", zh: "水", cat: "餐饮" },
  { id: "w_ocha", jp: "お茶", kana: "おちゃ", romaji: "ocha", zh: "茶", cat: "餐饮" },
  { id: "w_kohii", jp: "コーヒー", kana: "コーヒー", romaji: "koohii", zh: "咖啡", cat: "餐饮" },
  { id: "w_biru", jp: "ビール", kana: "ビール", romaji: "biiru", zh: "啤酒", cat: "餐饮" },
  { id: "w_gohan", jp: "ご飯", kana: "ごはん", romaji: "gohan", zh: "米饭／饭", cat: "餐饮" },
  { id: "w_sushi", jp: "寿司", kana: "すし", romaji: "sushi", zh: "寿司", cat: "餐饮" },
  { id: "w_raamen", jp: "ラーメン", kana: "ラーメン", romaji: "raamen", zh: "拉面", cat: "餐饮" },
  { id: "w_oishii", jp: "美味しい", kana: "おいしい", romaji: "oishii", zh: "好吃", cat: "餐饮" },
  { id: "w_kaikei", jp: "お会計", kana: "おかいけい", romaji: "okaikei", zh: "结账", cat: "餐饮" },
  { id: "w_karai", jp: "辛い", kana: "からい", romaji: "karai", zh: "辣", cat: "餐饮" },

  // 住宿
  { id: "w_hoteru", jp: "ホテル", kana: "ホテル", romaji: "hoteru", zh: "酒店", cat: "住宿" },
  { id: "w_yoyaku", jp: "予約", kana: "よやく", romaji: "yoyaku", zh: "预约", cat: "住宿" },
  { id: "w_heya", jp: "部屋", kana: "へや", romaji: "heya", zh: "房间", cat: "住宿" },
  { id: "w_nimotsu", jp: "荷物", kana: "にもつ", romaji: "nimotsu", zh: "行李", cat: "住宿" },
  { id: "w_kagi", jp: "鍵", kana: "かぎ", romaji: "kagi", zh: "钥匙", cat: "住宿" },
  { id: "w_toire", jp: "トイレ", kana: "トイレ", romaji: "toire", zh: "厕所", cat: "住宿" },
  { id: "w_oyu", jp: "お湯", kana: "おゆ", romaji: "oyu", zh: "热水", cat: "住宿" },
  { id: "w_dengen", jp: "電源", kana: "でんげん", romaji: "dengen", zh: "电源", cat: "住宿" },
  { id: "w_juuden", jp: "充電", kana: "じゅうでん", romaji: "juuden", zh: "充电", cat: "住宿" },

  // 购物
  { id: "w_okane", jp: "お金", kana: "おかね", romaji: "okane", zh: "钱", cat: "购物" },
  { id: "w_en", jp: "円", kana: "えん", romaji: "en", zh: "日元", cat: "购物" },
  { id: "w_ikura", jp: "いくら", kana: "いくら", romaji: "ikura", zh: "多少钱", cat: "购物" },
  { id: "w_takai", jp: "高い", kana: "たかい", romaji: "takai", zh: "贵／高", cat: "购物" },
  { id: "w_yasui", jp: "安い", kana: "やすい", romaji: "yasui", zh: "便宜", cat: "购物" },
  { id: "w_kau", jp: "買う", kana: "かう", romaji: "kau", zh: "买", cat: "购物" },
  { id: "w_omiyage", jp: "お土産", kana: "おみやげ", romaji: "omiyage", zh: "纪念品", cat: "购物" },
  { id: "w_mise", jp: "店", kana: "みせ", romaji: "mise", zh: "店", cat: "购物" },
  { id: "w_konbini", jp: "コンビニ", kana: "コンビニ", romaji: "konbini", zh: "便利店", cat: "购物" },
  { id: "w_kaado", jp: "カード", kana: "カード", romaji: "kaado", zh: "银行卡", cat: "购物" },
  { id: "w_fukuro", jp: "袋", kana: "ふくろ", romaji: "fukuro", zh: "袋子", cat: "购物" },

  // 问路求助
  { id: "w_michi", jp: "道", kana: "みち", romaji: "michi", zh: "路", cat: "问路" },
  { id: "w_kousaten", jp: "交差点", kana: "こうさてん", romaji: "kousaten", zh: "十字路口", cat: "问路" },
  { id: "w_migi", jp: "右", kana: "みぎ", romaji: "migi", zh: "右", cat: "问路" },
  { id: "w_hidari", jp: "左", kana: "ひだり", romaji: "hidari", zh: "左", cat: "问路" },
  { id: "w_massugu", jp: "まっすぐ", kana: "まっすぐ", romaji: "massugu", zh: "直走", cat: "问路" },
  { id: "w_chikai", jp: "近い", kana: "ちかい", romaji: "chikai", zh: "近", cat: "问路" },
  { id: "w_tooi", jp: "遠い", kana: "とおい", romaji: "tooi", zh: "远", cat: "问路" },
  { id: "w_doko", jp: "どこ", kana: "どこ", romaji: "doko", zh: "哪里", cat: "问路" },
  { id: "w_chizu", jp: "地図", kana: "ちず", romaji: "chizu", zh: "地图", cat: "问路" },
  { id: "w_tasuke", jp: "助けて", kana: "たすけて", romaji: "tasukete", zh: "救命", cat: "问路" },
  { id: "w_byouin", jp: "病院", kana: "びょういん", romaji: "byouin", zh: "医院", cat: "问路" },
  { id: "w_kusuri", jp: "薬", kana: "くすり", romaji: "kusuri", zh: "药", cat: "问路" },

  // 寒暄
  { id: "w_konnichiwa", jp: "こんにちは", kana: "こんにちは", romaji: "konnichiwa", zh: "你好", cat: "寒暄" },
  { id: "w_ohayou", jp: "おはよう", kana: "おはよう", romaji: "ohayou", zh: "早上好", cat: "寒暄" },
  { id: "w_konbanwa", jp: "こんばんは", kana: "こんばんは", romaji: "konbanwa", zh: "晚上好", cat: "寒暄" },
  { id: "w_arigatou", jp: "ありがとう", kana: "ありがとう", romaji: "arigatou", zh: "谢谢", cat: "寒暄" },
  { id: "w_sumimasen", jp: "すみません", kana: "すみません", romaji: "sumimasen", zh: "不好意思／打扰了", cat: "寒暄" },
  { id: "w_hai", jp: "はい", kana: "はい", romaji: "hai", zh: "是／好的", cat: "寒暄" },
  { id: "w_iie", jp: "いいえ", kana: "いいえ", romaji: "iie", zh: "不是", cat: "寒暄" },
  { id: "w_onegai", jp: "お願いします", kana: "おねがいします", romaji: "onegaishimasu", zh: "拜托了", cat: "寒暄" },
  { id: "w_daijoubu", jp: "大丈夫", kana: "だいじょうぶ", romaji: "daijoubu", zh: "没关系", cat: "寒暄" },
  { id: "w_wakarimasen", jp: "わかりません", kana: "わかりません", romaji: "wakarimasen", zh: "不明白", cat: "寒暄" },
  { id: "w_sayounara", jp: "さようなら", kana: "さようなら", romaji: "sayounara", zh: "再见", cat: "寒暄" },
  { id: "w_nihongo", jp: "日本語", kana: "にほんご", romaji: "nihongo", zh: "日语", cat: "寒暄" },
];
