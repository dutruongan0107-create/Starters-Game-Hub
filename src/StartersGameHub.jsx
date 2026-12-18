import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
// ============================================================================
// 1. STORAGE KEYS & CẤU HÌNH MẶC ĐỊNH
// ============================================================================
const STORAGE_KEYS = {
  MASTERY: "starters_v3_mastery",
  CUSTOM_UNITS: "starters_v3_custom_units",
  UNIT_OVERRIDES: "starters_v3_unit_overrides",
  SCOREBOARD: "starters_v3_scoreboard",
  SETTINGS: "starters_v3_settings",
};

const DEFAULT_TEAMS = [
  { id: "t1", name: "Đội 1", score: 0, color: "#4F46E5", badge: "bg-indigo-600", soft: "bg-indigo-50 border-indigo-200 text-indigo-800" },
  { id: "t2", name: "Đội 2", score: 0, color: "#059669", badge: "bg-emerald-600", soft: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { id: "t3", name: "Đội 3", score: 0, color: "#D97706", badge: "bg-amber-500", soft: "bg-amber-50 border-amber-200 text-amber-800" },
  { id: "t4", name: "Đội 4", score: 0, color: "#E11D48", badge: "bg-rose-500", soft: "bg-rose-50 border-rose-200 text-rose-800" },
];

// ============================================================================
// 2. KHO DỮ LIỆU 15 UNIT PRE-A1 STARTERS ĐẦY ĐỦ (350+ TỪ + PHIÊN ÂM IPA BrE + CÂU CẤU TRÚC)
//    Format tuple: [word, ipa, meaningVi, pos, sentence, emoji]
//    Sentence tuple: [sentenceWithBracket, meaningVi]
// ============================================================================
const RAW_UNITS = [
  {
    id: "u1-colours",
    title: "Unit 1: Colours",
    emoji: "🎨",
    color: "from-rose-500 to-amber-500",
    tuples: [
      ["black", "/blæk/", "màu đen", "adj", "The cat is black.", "⬛"],
      ["blue", "/bluː/", "màu xanh dương", "adj", "The sky is blue.", "🟦"],
      ["brown", "/braʊn/", "màu nâu", "adj", "My teddy bear is brown.", "🟫"],
      ["green", "/ɡriːn/", "màu xanh lá", "adj", "The frog is green.", "🟩"],
      ["grey", "/ɡreɪ/", "màu xám", "adj", "The elephant is grey.", "🩶"],
      ["orange", "/ˈɒr.ɪndʒ/", "màu cam", "adj", "I have an orange bag.", "🟧"],
      ["pink", "/pɪŋk/", "màu hồng", "adj", "Her dress is pink.", "🩷"],
      ["purple", "/ˈpɜː.pəl/", "màu tím", "adj", "The grape is purple.", "🟪"],
      ["red", "/red/", "màu đỏ", "adj", "This apple is red.", "🟥"],
      ["white", "/waɪt/", "màu trắng", "adj", "The sheep is white.", "⬜"],
      ["yellow", "/ˈjel.əʊ/", "màu vàng", "adj", "The sun is yellow.", "🟨"],
    ],
    sentences: [
      ["What [colour] is the sky?", "Bầu trời màu gì?"],
      ["The apple is [red].", "Quả táo màu đỏ."],
      ["My favourite colour is [blue].", "Màu yêu thích của tớ là xanh dương."],
      ["Is the frog [green]?", "Con ếch có màu xanh lá phải không?"],
      ["What colour [are] your shoes?", "Đôi giày của bạn màu gì?"],
      ["It is [yellow] and black.", "Nó màu vàng và đen."],
    ],
  },
  {
    id: "u2-numbers",
    title: "Unit 2: Numbers 1–20",
    emoji: "🔢",
    color: "from-sky-500 to-indigo-500",
    tuples: [
      ["one", "/wʌn/", "số một", "num", "I have one nose.", "1️⃣"],
      ["two", "/tuː/", "số hai", "num", "I have two eyes.", "2️⃣"],
      ["three", "/θriː/", "số ba", "num", "There are three birds.", "3️⃣"],
      ["four", "/fɔː/", "số bốn", "num", "A dog has four legs.", "4️⃣"],
      ["five", "/faɪv/", "số năm", "num", "I have five pens.", "5️⃣"],
      ["six", "/sɪks/", "số sáu", "num", "I am six years old.", "6️⃣"],
      ["seven", "/ˈsev.ən/", "số bảy", "num", "Seven ducks are swimming.", "7️⃣"],
      ["eight", "/eɪt/", "số tám", "num", "A spider has eight legs.", "8️⃣"],
      ["nine", "/naɪn/", "số chín", "num", "She has nine books.", "9️⃣"],
      ["ten", "/ten/", "số mười", "num", "Count from one to ten.", "🔟"],
      ["eleven", "/ɪˈlev.ən/", "số mười một", "num", "There are eleven boys.", "11"],
      ["twelve", "/twelv/", "số mười hai", "num", "The clock says twelve.", "12"],
      ["thirteen", "/ˌθɜːˈtiːn/", "số mười ba", "num", "He has thirteen marbles.", "13"],
      ["fourteen", "/ˌfɔːˈtiːn/", "số mười bốn", "num", "I see fourteen flowers.", "14"],
      ["fifteen", "/ˌfɪfˈtiːn/", "số mười lăm", "num", "There are fifteen chairs.", "15"],
      ["sixteen", "/ˌsɪksˈtiːn/", "số mười sáu", "num", "She draws sixteen stars.", "16"],
      ["seventeen", "/ˌsev.ənˈtiːn/", "số mười bảy", "num", "There are seventeen peas.", "17"],
      ["eighteen", "/ˌeɪˈtiːn/", "số mười tám", "num", "I count eighteen apples.", "18"],
      ["nineteen", "/ˌnaɪnˈtiːn/", "số mười chín", "num", "He has nineteen pencils.", "19"],
      ["twenty", "/ˈtwen.ti/", "số hai mươi", "num", "There are twenty students.", "20"],
    ],
    sentences: [
      ["How [many] birds are there?", "Có bao nhiêu con chim?"],
      ["There [are] three ducks in the water.", "Có ba con vịt dưới nước."],
      ["There [is] one red apple.", "Có một quả táo đỏ."],
      ["I am [seven] years old.", "Tớ bảy tuổi."],
      ["A spider has [eight] legs.", "Con nhện có tám chân."],
      ["Let's count from one to [twenty].", "Hãy đếm từ một đến hai mươi."],
    ],
  },
  {
    id: "u3-animals",
    title: "Unit 3: Animals",
    emoji: "🐾",
    color: "from-emerald-500 to-teal-600",
    tuples: [
      ["bee", "/biː/", "con ong", "n", "Look at the yellow bee.", "🐝"],
      ["bird", "/bɜːd/", "con chim", "n", "A small bird is singing.", "🐦"],
      ["cat", "/kæt/", "con mèo", "n", "The cat is on the sofa.", "🐱"],
      ["chicken", "/ˈtʃɪk.ɪn/", "con gà", "n", "The chicken is in the garden.", "🐔"],
      ["cow", "/kaʊ/", "con bò", "n", "The cow is black and white.", "🐮"],
      ["crocodile", "/ˈkrɒk.ə.daɪl/", "con cá sấu", "n", "The crocodile can swim.", "🐊"],
      ["dog", "/dɒɡ/", "con chó", "n", "My dog likes to run.", "🐶"],
      ["donkey", "/ˈdɒŋ.ki/", "con lừa", "n", "The donkey is grey.", "🫏"],
      ["duck", "/dʌk/", "con vịt", "n", "The duck swims in the water.", "🦆"],
      ["elephant", "/ˈel.ɪ.fənt/", "con voi", "n", "The elephant has big ears.", "🐘"],
      ["fish", "/fɪʃ/", "con cá", "n", "There is a red fish.", "🐟"],
      ["frog", "/frɒɡ/", "con ếch", "n", "The green frog can jump.", "🐸"],
      ["giraffe", "/dʒɪˈrɑːf/", "hươu cao cổ", "n", "The giraffe is very tall.", "🦒"],
      ["goat", "/ɡəʊt/", "con dê", "n", "The goat eats grass.", "🐐"],
      ["hippo", "/ˈhɪp.əʊ/", "con hà mã", "n", "The hippo is in the water.", "🦛"],
      ["horse", "/hɔːs/", "con ngựa", "n", "I can ride a horse.", "🐴"],
      ["jellyfish", "/ˈdʒel.i.fɪʃ/", "con sứa", "n", "The jellyfish is in the sea.", "🪼"],
      ["lizard", "/ˈlɪz.əd/", "con thằn lằn", "n", "A little lizard is on the wall.", "🦎"],
      ["monkey", "/ˈmʌŋ.ki/", "con khỉ", "n", "The monkey likes bananas.", "🐒"],
      ["mouse", "/maʊs/", "con chuột", "n", "The mouse is very small.", "🐭"],
      ["polar bear", "/ˈpəʊ.lə beər/", "gấu Bắc Cực", "n", "The polar bear is white.", "🐻‍❄️"],
      ["sheep", "/ʃiːp/", "con cừu", "n", "The sheep is white and soft.", "🐑"],
      ["snake", "/sneɪk/", "con rắn", "n", "The green snake is long.", "🐍"],
      ["spider", "/ˈspaɪ.dər/", "con nhện", "n", "There is a spider under the chair.", "🕷️"],
      ["tail", "/teɪl/", "cái đuôi", "n", "The monkey has a long tail.", "〰️"],
      ["tiger", "/ˈtaɪ.ɡər/", "con hổ", "n", "The tiger is orange and black.", "🐯"],
      ["zebra", "/ˈzeb.rə/", "ngựa vằn", "n", "A zebra has black stripes.", "🦓"],
      ["zoo", "/zuː/", "sở thú", "n", "We see tigers at the zoo.", "🦁"],
    ],
    sentences: [
      ["It [has] got a long tail.", "Nó có một cái đuôi dài."],
      ["A snake [hasn't] got any legs.", "Con rắn không có chân nào cả."],
      ["Can a frog [swim]?", "Con ếch có bơi được không?"],
      ["This [is] an elephant.", "Đây là một con voi."],
      ["These [are] yellow ducks.", "Đây là những con vịt màu vàng."],
      ["The giraffe [is] very tall.", "Hươu cao cổ rất cao."],
    ],
  },
  {
    id: "u4-food",
    title: "Unit 4: Food & Drink",
    emoji: "🍎",
    color: "from-orange-500 to-red-500",
    tuples: [
      ["apple", "/ˈæp.əl/", "quả táo", "n", "I eat a red apple.", "🍎"],
      ["banana", "/bəˈnɑː.nə/", "quả chuối", "n", "The monkey eats a banana.", "🍌"],
      ["bean", "/biːn/", "hạt đậu", "n", "Here is a green bean.", "🫘"],
      ["bread", "/bred/", "bánh mì", "n", "I like bread for breakfast.", "🍞"],
      ["breakfast", "/ˈbrek.fəst/", "bữa sáng", "n", "It is time for breakfast.", "🥞"],
      ["burger", "/ˈbɜː.ɡər/", "bánh burger", "n", "Tom eats a big burger.", "🍔"],
      ["cake", "/keɪk/", "bánh ngọt", "n", "This is a birthday cake.", "🎂"],
      ["candy", "/ˈkæn.di/", "kẹo", "n", "The candy is sweet.", "🍬"],
      ["carrot", "/ˈkær.ət/", "củ cà rốt", "n", "The rabbit likes a carrot.", "🥕"],
      ["chips", "/tʃɪps/", "khoai tây chiên", "n", "These are hot chips.", "🍟"],
      ["chocolate", "/ˈtʃɒk.lət/", "sô-cô-la", "n", "I love brown chocolate.", "🍫"],
      ["coconut", "/ˈkəʊ.kə.nʌt/", "quả dừa", "n", "Look at that coconut.", "🥥"],
      ["dinner", "/ˈdɪn.ər/", "bữa tối", "n", "We eat dinner at home.", "🍽️"],
      ["egg", "/eɡ/", "quả trứng", "n", "I have an egg.", "🥚"],
      ["fruit", "/fruːt/", "trái cây", "n", "Fruit is good for you.", "🍇"],
      ["grape", "/ɡreɪp/", "quả nho", "n", "This is a purple grape.", "🍇"],
      ["ice cream", "/ˌaɪs ˈkriːm/", "kem", "n", "She likes ice cream.", "🍦"],
      ["juice", "/dʒuːs/", "nước ép", "n", "I drink apple juice.", "🧃"],
      ["kiwi", "/ˈkiː.wiː/", "quả kiwi", "n", "A kiwi is green inside.", "🥝"],
      ["lemon", "/ˈlem.ən/", "chanh vàng", "n", "The lemon is yellow.", "🍋"],
      ["lemonade", "/ˌlem.əˈneɪd/", "nước chanh", "n", "I like cold lemonade.", "🥤"],
      ["lime", "/laɪm/", "chanh xanh", "n", "This is a green lime.", "🍈"],
      ["lunch", "/lʌntʃ/", "bữa trưa", "n", "I eat lunch at school.", "🥪"],
      ["mango", "/ˈmæŋ.ɡəʊ/", "quả xoài", "n", "The mango is sweet.", "🥭"],
      ["meat", "/miːt/", "thịt", "n", "We have meat for dinner.", "🥩"],
      ["meatballs", "/ˈmiːt.bɔːlz/", "thịt viên", "n", "These are yummy meatballs.", "🧆"],
      ["milk", "/mɪlk/", "sữa", "n", "The cat drinks milk.", "🥛"],
      ["onion", "/ˈʌn.jən/", "củ hành", "n", "This is an onion.", "🧅"],
      ["pea", "/piː/", "đậu Hà Lan", "n", "Here is a small pea.", "🟢"],
      ["pear", "/peər/", "quả lê", "n", "She eats a green pear.", "🍐"],
      ["pie", "/paɪ/", "bánh nướng", "n", "Mum bakes an apple pie.", "🥧"],
      ["pineapple", "/ˈpaɪn.æp.əl/", "quả dứa / thơm", "n", "The pineapple is yellow.", "🍍"],
      ["potato", "/pəˈteɪ.təʊ/", "củ khoai tây", "n", "I have a big potato.", "🥔"],
      ["rice", "/raɪs/", "cơm / gạo", "n", "We eat rice every day.", "🍚"],
      ["sausage", "/ˈsɒs.ɪdʒ/", "xúc xích", "n", "He eats a sausage.", "🌭"],
      ["tomato", "/təˈmɑː.təʊ/", "quả cà chua", "n", "The tomato is red.", "🍅"],
      ["water", "/ˈwɔː.tər/", "nước", "n", "Drink some water.", "💧"],
      ["watermelon", "/ˈwɔː.tə.mel.ən/", "dưa hấu", "n", "I like red watermelon.", "🍉"],
    ],
    sentences: [
      ["Do you [like] bananas?", "Bạn có thích chuối không?"],
      ["Yes, I [do].", "Có, tớ có thích."],
      ["No, I [don't] like onions.", "Không, tớ không thích hành tây."],
      ["Would you like [some] milk?", "Bạn có muốn uống chút sữa không?"],
      ["I am [eating] a mango now.", "Tớ đang ăn một quả xoài."],
      ["She [drinks] apple juice for breakfast.", "Cô ấy uống nước táo vào bữa sáng."],
    ],
  },
  {
    id: "u5-clothes",
    title: "Unit 5: Clothes",
    emoji: "👕",
    color: "from-violet-500 to-purple-600",
    tuples: [
      ["bag", "/bæɡ/", "cái túi", "n", "My book is in the bag.", "🛍️"],
      ["baseball cap", "/ˈbeɪs.bɔːl kæp/", "mũ lưỡi trai", "n", "He wears a baseball cap.", "🧢"],
      ["boots", "/buːts/", "đôi ủng / bốt", "n", "These are my brown boots.", "🥾"],
      ["clothes", "/kləʊðz/", "quần áo", "n", "Put your clothes away.", "🧺"],
      ["dress", "/dres/", "váy liền", "n", "She wears a pink dress.", "👗"],
      ["glasses", "/ˈɡlɑː.sɪz/", "cặp kính", "n", "Dad wears glasses to read.", "👓"],
      ["handbag", "/ˈhænd.bæɡ/", "túi xách tay", "n", "Mum has a red handbag.", "👜"],
      ["hat", "/hæt/", "cái mũ", "n", "I have a big yellow hat.", "👒"],
      ["jacket", "/ˈdʒæk.ɪt/", "áo khoác", "n", "Put on your jacket.", "🧥"],
      ["jeans", "/dʒiːnz/", "quần jean", "n", "These are my blue jeans.", "👖"],
      ["shirt", "/ʃɜːt/", "áo sơ mi", "n", "He wears a white shirt.", "👔"],
      ["shoe", "/ʃuː/", "chiếc giày", "n", "Where is my other shoe?", "👟"],
      ["shorts", "/ʃɔːts/", "quần ngắn", "n", "I wear shorts in summer.", "🩳"],
      ["skirt", "/skɜːt/", "chân váy", "n", "Her skirt is green.", "👗"],
      ["sock", "/sɒk/", "chiếc tất", "n", "This is a blue sock.", "🧦"],
      ["trousers", "/ˈtraʊ.zəz/", "quần dài", "n", "His trousers are black.", "👖"],
      ["T-shirt", "/ˈtiː.ʃɜːt/", "áo phông", "n", "I like your yellow T-shirt.", "👕"],
      ["watch", "/wɒtʃ/", "đồng hồ đeo tay", "n", "Look at my new watch.", "⌚"],
    ],
    sentences: [
      ["She is [wearing] a pink dress.", "Cô ấy đang mặc một chiếc váy hồng."],
      ["[Whose] hat is this?", "Chiếc mũ này là của ai?"],
      ["Put [on] your jacket, please.", "Làm ơn mặc áo khoác vào nhé."],
      ["These are [my] blue jeans.", "Đây là chiếc quần jean xanh của tớ."],
      ["He [is] wearing a white shirt.", "Cậu ấy đang mặc áo sơ mi trắng."],
      ["Are [these] your socks?", "Đây có phải tất của bạn không?"],
    ],
  },
  {
    id: "u6-body",
    title: "Unit 6: Body & Face",
    emoji: "😊",
    color: "from-amber-500 to-orange-500",
    tuples: [
      ["arm", "/ɑːm/", "cánh tay", "n", "Raise your right arm.", "💪"],
      ["body", "/ˈbɒd.i/", "cơ thể", "n", "This is my body.", "🧍"],
      ["ear", "/ɪər/", "cái tai", "n", "I listen with my ear.", "👂"],
      ["eye", "/aɪ/", "con mắt", "n", "Close one eye.", "👁️"],
      ["face", "/feɪs/", "khuôn mặt", "n", "Wash your face.", "🙂"],
      ["foot", "/fʊt/", "bàn chân (số ít)", "n", "My foot is small.", "🦶"],
      ["feet", "/fiːt/", "hai bàn chân", "n", "My feet are clean.", "👣"],
      ["hair", "/heər/", "tóc", "n", "She has long black hair.", "💇"],
      ["hand", "/hænd/", "bàn tay", "n", "Clap your hands!", "✋"],
      ["head", "/hed/", "cái đầu", "n", "Put the hat on your head.", "🗣️"],
      ["leg", "/leɡ/", "cái chân", "n", "I can jump on one leg.", "🦵"],
      ["mouth", "/maʊθ/", "cái miệng", "n", "Open your mouth.", "👄"],
      ["nose", "/nəʊz/", "cái mũi", "n", "Touch your nose.", "👃"],
      ["smile", "/smaɪl/", "nụ cười", "n", "She has a big smile.", "😁"],
      ["tooth", "/tuːθ/", "một chiếc răng", "n", "I have a clean tooth.", "🦷"],
      ["teeth", "/tiːθ/", "hàm răng (số nhiều)", "n", "Brush your teeth!", "😁"],
    ],
    sentences: [
      ["[Touch] your nose!", "Hãy chạm vào mũi của bạn!"],
      ["I have [got] two eyes.", "Tớ có hai con mắt."],
      ["Her [hair] is long and black.", "Tóc của cô ấy dài và đen."],
      ["Brush your [teeth] every day.", "Hãy đánh răng mỗi ngày."],
      ["The elephant has big [ears].", "Con voi có đôi tai to."],
      ["Clap your [hands]!", "Hãy vỗ tay nào!"],
    ],
  },
  {
    id: "u7-family",
    title: "Unit 7: Family & Friends",
    emoji: "👨‍👩‍👧‍👦",
    color: "from-pink-500 to-rose-500",
    tuples: [
      ["baby", "/ˈbeɪ.bi/", "em bé", "n", "The baby is sleeping.", "👶"],
      ["boy", "/bɔɪ/", "cậu bé", "n", "The boy is playing.", "👦"],
      ["brother", "/ˈbrʌð.ər/", "anh / em trai", "n", "My brother is ten.", "🧑"],
      ["child", "/tʃaɪld/", "đứa trẻ", "n", "One child is reading.", "🧒"],
      ["cousin", "/ˈkʌz.ən/", "anh chị em họ", "n", "My cousin lives near me.", "🙂"],
      ["dad", "/dæd/", "bố / ba", "n", "My dad drives a car.", "👨"],
      ["family", "/ˈfæm.əl.i/", "gia đình", "n", "I love my family.", "👪"],
      ["father", "/ˈfɑː.ðər/", "cha / bố", "n", "My father is tall.", "👨‍💼"],
      ["friend", "/frend/", "người bạn", "n", "She is my best friend.", "🤝"],
      ["girl", "/ɡɜːl/", "cô bé", "n", "The girl has a doll.", "👧"],
      ["grandfather", "/ˈɡræn.fɑː.ðər/", "ông", "n", "My grandfather tells stories.", "👴"],
      ["grandma", "/ˈɡræn.mɑː/", "bà", "n", "Grandma makes a cake.", "👵"],
      ["grandmother", "/ˈɡræn.mʌð.ər/", "bà", "n", "My grandmother likes flowers.", "👵"],
      ["grandpa", "/ˈɡræn.pɑː/", "ông", "n", "Grandpa is fishing.", "👴"],
      ["man", "/mæn/", "người đàn ông", "n", "The man is eating.", "🧔"],
      ["mother", "/ˈmʌð.ər/", "mẹ", "n", "My mother is a teacher.", "👩"],
      ["mum", "/mʌm/", "mẹ", "n", "My mum is kind.", "👩"],
      ["sister", "/ˈsɪs.tər/", "chị / em gái", "n", "My sister has long hair.", "👧"],
      ["woman", "/ˈwʊm.ən/", "người phụ nữ", "n", "The woman has a bag.", "👩‍🦰"],
    ],
    sentences: [
      ["[Who] is this?", "Đây là ai vậy?"],
      ["This is my [sister].", "Đây là chị/em gái của tớ."],
      ["How [old] is your brother?", "Anh/em trai bạn bao nhiêu tuổi?"],
      ["My [grandpa] likes fishing.", "Ông của tớ thích câu cá."],
      ["[She] is my best friend.", "Cô ấy là bạn thân nhất của tớ."],
      ["I [love] my family.", "Tớ yêu gia đình của tớ."],
    ],
  },
  {
    id: "u8-home",
    title: "Unit 8: The Home & Furniture",
    emoji: "🏠",
    color: "from-teal-500 to-cyan-600",
    tuples: [
      ["armchair", "/ˈɑːm.tʃeər/", "ghế bành", "n", "Grandpa sits in the armchair.", "🛋️"],
      ["bath", "/bɑːθ/", "bồn tắm", "n", "The bath is white.", "🛁"],
      ["bathroom", "/ˈbɑːθ.ruːm/", "phòng tắm", "n", "Wash hands in the bathroom.", "🚿"],
      ["bed", "/bed/", "cái giường", "n", "I sleep in my bed.", "🛏️"],
      ["bedroom", "/ˈbed.ruːm/", "phòng ngủ", "n", "My bed is in the bedroom.", "🛌"],
      ["bookcase", "/ˈbʊk.keɪs/", "giá sách", "n", "Books are on the bookcase.", "📚"],
      ["box", "/bɒks/", "cái hộp", "n", "The toy is in the box.", "📦"],
      ["chair", "/tʃeər/", "cái ghế", "n", "Sit on the chair.", "🪑"],
      ["clock", "/klɒk/", "đồng hồ treo tường", "n", "The clock is on the wall.", "🕰️"],
      ["computer", "/kəmˈpjuː.tər/", "máy tính", "n", "The computer is on the desk.", "💻"],
      ["cupboard", "/ˈkʌb.əd/", "tủ chén / tủ tường", "n", "Plates are in the cupboard.", "🗄️"],
      ["dining room", "/ˈdaɪ.nɪŋ ruːm/", "phòng ăn", "n", "We eat in the dining room.", "🍽️"],
      ["door", "/dɔːr/", "cửa ra vào", "n", "Close the door please.", "🚪"],
      ["flat", "/flæt/", "căn hộ", "n", "They live in a flat.", "🏢"],
      ["floor", "/flɔːr/", "sàn nhà", "n", "The ball is on the floor.", "🟫"],
      ["garden", "/ˈɡɑː.dən/", "khu vườn", "n", "Flowers grow in the garden.", "🏡"],
      ["hall", "/hɔːl/", "hành lang / sảnh", "n", "The bike is in the hall.", "🚪"],
      ["house", "/haʊs/", "ngôi nhà", "n", "Our house has a red door.", "🏠"],
      ["kitchen", "/ˈkɪtʃ.ən/", "nhà bếp", "n", "Dad is cooking in the kitchen.", "🍳"],
      ["lamp", "/læmp/", "đèn bàn", "n", "Turn on the lamp.", "💡"],
      ["living room", "/ˈlɪv.ɪŋ ruːm/", "phòng khách", "n", "We watch TV in the living room.", "🛋️"],
      ["mat", "/mæt/", "tấm thảm chùi chân", "n", "The cat sits on the mat.", "🟫"],
      ["mirror", "/ˈmɪr.ər/", "cái gương", "n", "Look in the mirror.", "🪞"],
      ["phone", "/fəʊn/", "điện thoại", "n", "The phone is on the table.", "📱"],
      ["picture", "/ˈpɪk.tʃər/", "bức tranh", "n", "There is a picture on the wall.", "🖼️"],
      ["radio", "/ˈreɪ.di.əʊ/", "đài radio", "n", "Turn on the radio.", "📻"],
      ["rug", "/rʌɡ/", "tấm thảm trải sàn", "n", "The rug is soft and blue.", "🧶"],
      ["sofa", "/ˈsəʊ.fə/", "ghế sofa", "n", "Sit on the sofa.", "🛋️"],
      ["table", "/ˈteɪ.bəl/", "cái bàn", "n", "The cake is on the table.", "🪵"],
      ["television", "/ˈtel.ɪ.vɪʒ.ən/", "ti vi", "n", "We watch the television.", "📺"],
      ["wall", "/wɔːl/", "bức tường", "n", "The clock is on the wall.", "🧱"],
      ["window", "/ˈwɪn.dəʊ/", "cửa sổ", "n", "Open the window.", "🪟"],
    ],
    sentences: [
      ["[Where] is the cat?", "Con mèo ở đâu?"],
      ["The cat is [under] the table.", "Con mèo ở dưới gầm bàn."],
      ["There [is] a sofa in the living room.", "Có một chiếc sofa trong phòng khách."],
      ["The clock is [on] the wall.", "Đồng hồ ở trên tường."],
      ["Books are in the [bookcase].", "Sách ở trong giá sách."],
      ["My toys are [in] the box.", "Đồ chơi của tớ ở trong hộp."],
    ],
  },
  {
    id: "u9-school",
    title: "Unit 9: School & Classroom",
    emoji: "🏫",
    color: "from-blue-600 to-indigo-600",
    tuples: [
      ["answer", "/ˈɑːn.sər/", "câu trả lời", "n", "Write the right answer.", "✔️"],
      ["board", "/bɔːd/", "cái bảng", "n", "Look at the board.", "📋"],
      ["book", "/bʊk/", "quyển sách", "n", "Open your English book.", "📖"],
      ["classroom", "/ˈklɑːs.ruːm/", "lớp học", "n", "Our classroom is big.", "🏫"],
      ["colour", "/ˈkʌl.ər/", "màu sắc / tô màu", "v", "Colour the bird blue.", "🖍️"],
      ["crayon", "/ˈkreɪ.ɒn/", "bút sáp màu", "n", "Draw with a red crayon.", "🖍️"],
      ["desk", "/desk/", "bàn học", "n", "My pen is on the desk.", "🧑‍💻"],
      ["draw", "/drɔː/", "vẽ (bút chì)", "v", "I like to draw.", "✏️"],
      ["eraser", "/ɪˈreɪ.zər/", "cục tẩy (Mỹ)", "n", "I have a white eraser.", "🧽"],
      ["keyboard", "/ˈkiː.bɔːd/", "bàn phím", "n", "Type on the keyboard.", "⌨️"],
      ["learn", "/lɜːn/", "học", "v", "We learn English.", "🧠"],
      ["lesson", "/ˈles.ən/", "bài học", "n", "I like our English lesson.", "📝"],
      ["letter", "/ˈlet.ər/", "chữ cái / lá thư", "n", "Write the letter A.", "✉️"],
      ["line", "/laɪn/", "đường kẻ / hàng", "n", "Draw a straight line.", "➖"],
      ["listen", "/ˈlɪs.ən/", "lắng nghe", "v", "Listen to the teacher.", "👂"],
      ["look", "/lʊk/", "nhìn", "v", "Look at the picture.", "👀"],
      ["page", "/peɪdʒ/", "trang giấy", "n", "Go to page five.", "📄"],
      ["painting", "/ˈpeɪn.tɪŋ/", "bức tranh vẽ", "n", "Look at my painting.", "🎨"],
      ["paper", "/ˈpeɪ.pər/", "giấy", "n", "Give me some paper.", "📃"],
      ["pen", "/pen/", "bút mực", "n", "I write with a blue pen.", "🖊️"],
      ["pencil", "/ˈpen.səl/", "bút chì", "n", "This is a yellow pencil.", "✏️"],
      ["playground", "/ˈpleɪ.ɡraʊnd/", "sân chơi", "n", "We run in the playground.", "🛝"],
      ["question", "/ˈkwes.tʃən/", "câu hỏi", "n", "Ask a question.", "❓"],
      ["read", "/riːd/", "đọc", "v", "Read this story.", "📖"],
      ["rubber", "/ˈrʌb.ər/", "cục tẩy (Anh)", "n", "Can I have a rubber?", "🧽"],
      ["ruler", "/ˈruː.lər/", "thước kẻ", "n", "My ruler is long.", "📏"],
      ["school", "/skuːl/", "trường học", "n", "I walk to school.", "🏫"],
      ["spell", "/spel/", "đánh vần", "v", "How do you spell tiger?", "🔤"],
      ["story", "/ˈstɔː.ri/", "câu chuyện", "n", "Read me a story.", "📘"],
      ["teacher", "/ˈtiː.tʃər/", "giáo viên", "n", "Our teacher is smiling.", "👩‍🏫"],
      ["tick", "/tɪk/", "dấu tích ✓", "v", "Put a tick in the box.", "✅"],
      ["write", "/raɪt/", "viết", "v", "Write your name here.", "✍️"],
    ],
    sentences: [
      ["[Open] your English book.", "Hãy mở sách tiếng Anh ra."],
      ["How do you [spell] your name?", "Bạn đánh vần tên mình thế nào?"],
      ["Can I [have] a pencil, please?", "Cho tớ mượn một cây bút chì được không?"],
      ["[Look] at the board.", "Hãy nhìn lên bảng."],
      ["[Listen] to the teacher.", "Hãy lắng nghe cô giáo."],
      ["Put a [tick] next to the right word.", "Đánh dấu tích bên cạnh từ đúng."],
    ],
  },
  {
    id: "u10-toys",
    title: "Unit 10: Toys & Play",
    emoji: "🧸",
    color: "from-fuchsia-500 to-pink-500",
    tuples: [
      ["alien", "/ˈeɪ.li.ən/", "người ngoài hành tinh", "n", "The green alien is funny.", "👽"],
      ["ball", "/bɔːl/", "quả bóng", "n", "Kick the red ball.", "⚽"],
      ["balloon", "/bəˈluːn/", "bóng bay", "n", "I have a blue balloon.", "🎈"],
      ["board game", "/ˈbɔːd ɡeɪm/", "trò chơi bàn cờ", "n", "Let's play a board game.", "🎲"],
      ["car", "/kɑːr/", "xe ô tô đồ chơi", "n", "Dad drives a red car.", "🚗"],
      ["doll", "/dɒl/", "búp bê", "n", "My sister loves her doll.", "🪆"],
      ["football", "/ˈfʊt.bɔːl/", "bóng đá", "n", "Kick the football!", "⚽"],
      ["game", "/ɡeɪm/", "trò chơi", "n", "This is a fun game.", "🕹️"],
      ["helicopter", "/ˈhel.ɪ.kɒp.tər/", "trực thăng", "n", "The helicopter flies high.", "🚁"],
      ["kite", "/kaɪt/", "con diều", "n", "The kite is in the sky.", "🪁"],
      ["lorry", "/ˈlɒr.i/", "xe tải (Anh)", "n", "A big lorry is on the road.", "🚛"],
      ["monster", "/ˈmɒn.stər/", "quái vật đồ chơi", "n", "The monster has three eyes.", "👾"],
      ["plane", "/pleɪn/", "máy bay", "n", "Look at the white plane!", "✈️"],
      ["robot", "/ˈrəʊ.bɒt/", "người máy", "n", "My robot can walk.", "🤖"],
      ["teddy", "/ˈted.i/", "gấu bông", "n", "My teddy is soft.", "🧸"],
      ["toy", "/tɔɪ/", "đồ chơi", "n", "Put your toy in the box.", "🎁"],
      ["train", "/treɪn/", "tàu hỏa", "n", "The toy train is long.", "🚂"],
      ["truck", "/trʌk/", "xe tải (Mỹ)", "n", "The yellow truck is big.", "🚚"],
    ],
    sentences: [
      ["What's your [favourite] toy?", "Đồ chơi yêu thích của bạn là gì?"],
      ["I am playing [with] my robot.", "Tớ đang chơi với người máy của tớ."],
      ["Have you [got] a blue kite?", "Bạn có một con diều màu xanh không?"],
      ["Yes, I [have].", "Có, tớ có."],
      ["My [teddy] is on the bed.", "Chú gấu bông của tớ ở trên giường."],
      ["Let's play a [board] game!", "Chúng ta cùng chơi trò bàn cờ nhé!"],
    ],
  },
  {
    id: "u11-sports",
    title: "Unit 11: Sports & Leisure",
    emoji: "⚽",
    color: "from-emerald-600 to-lime-600",
    tuples: [
      ["badminton", "/ˈbæd.mɪn.tən/", "cầu lông", "n", "We play badminton.", "🏸"],
      ["baseball", "/ˈbeɪs.bɔːl/", "bóng chày", "n", "He likes baseball.", "⚾"],
      ["basketball", "/ˈbɑː.skɪt.bɔːl/", "bóng rổ", "n", "Bounce the basketball.", "🏀"],
      ["bike", "/baɪk/", "xe đạp", "n", "I ride my bike.", "🚲"],
      ["bounce", "/baʊns/", "tâng / nảy bóng", "v", "Bounce the ball!", "⛹️"],
      ["catch", "/kætʃ/", "bắt bóng", "v", "Catch the ball!", "🧤"],
      ["fishing", "/ˈfɪʃ.ɪŋ/", "câu cá", "n", "Grandpa likes fishing.", "🎣"],
      ["fly", "/flaɪ/", "bay / thả diều", "v", "I can fly a kite.", "🪁"],
      ["hit", "/hɪt/", "đánh (bóng)", "v", "Hit the tennis ball.", "🏏"],
      ["hobby", "/ˈhɒb.i/", "sở thích", "n", "Drawing is my hobby.", "⭐"],
      ["hockey", "/ˈhɒk.i/", "khúc côn cầu", "n", "She plays hockey.", "🏑"],
      ["jump", "/dʒʌmp/", "nhảy", "v", "The frog can jump.", "🦘"],
      ["kick", "/kɪk/", "đá (bóng)", "v", "Kick the ball to me!", "🦵"],
      ["music", "/ˈmjuː.zɪk/", "âm nhạc", "n", "I listen to music.", "🎵"],
      ["paint", "/peɪnt/", "tô / vẽ màu", "v", "She likes to paint.", "🎨"],
      ["piano", "/piˈæn.əʊ/", "đàn piano", "n", "She plays the piano.", "🎹"],
      ["ride", "/raɪd/", "đi / cưỡi", "v", "He can ride a bike.", "🚴"],
      ["run", "/rʌn/", "chạy", "v", "Run to the park!", "🏃"],
      ["sing", "/sɪŋ/", "hát", "v", "We sing a song.", "🎤"],
      ["song", "/sɒŋ/", "bài hát", "n", "This is a happy song.", "🎶"],
      ["sport", "/spɔːt/", "môn thể thao", "n", "Tennis is a fun sport.", "🏅"],
      ["swim", "/swɪm/", "bơi", "v", "Ducks can swim well.", "🏊"],
      ["table tennis", "/ˈteɪ.bəl ten.ɪs/", "bóng bàn", "n", "We play table tennis.", "🏓"],
      ["tennis", "/ˈten.ɪs/", "quần vợt", "n", "She plays tennis.", "🎾"],
      ["throw", "/θrəʊ/", "ném", "v", "Throw the ball to Tom.", "🤾"],
    ],
    sentences: [
      ["Can you [play] badminton?", "Bạn có biết chơi cầu lông không?"],
      ["[Let's] play football!", "Chúng ta cùng chơi bóng đá nào!"],
      ["I like [swimming] in the sea.", "Tớ thích bơi ở biển."],
      ["He can [ride] a bike.", "Cậu ấy biết đi xe đạp."],
      ["She plays the [piano] well.", "Cô ấy chơi đàn piano giỏi."],
      ["[Catch] the red ball!", "Bắt lấy quả bóng đỏ đi!"],
    ],
  },
  {
    id: "u12-transport",
    title: "Unit 12: Transport & Places",
    emoji: "🚗",
    color: "from-sky-600 to-blue-700",
    tuples: [
      ["beach", "/biːtʃ/", "bãi biển", "n", "We play on the beach.", "🏖️"],
      ["boat", "/bəʊt/", "chiếc thuyền", "n", "The boat is on the water.", "🚤"],
      ["bookshop", "/ˈbʊk.ʃɒp/", "hiệu sách", "n", "We buy books at the bookshop.", "📚"],
      ["bus", "/bʌs/", "xe buýt", "n", "The school bus is yellow.", "🚌"],
      ["drive", "/draɪv/", "lái xe ô tô", "v", "Dad can drive a car.", "🚘"],
      ["flower", "/ˈflaʊ.ər/", "bông hoa", "n", "This pink flower is pretty.", "🌸"],
      ["grass", "/ɡrɑːs/", "cỏ", "n", "The cow eats green grass.", "🌿"],
      ["motorbike", "/ˈməʊ.tə.baɪk/", "xe máy", "n", "He rides a motorbike.", "🏍️"],
      ["park", "/pɑːk/", "công viên", "n", "Let's go to the park.", "🏞️"],
      ["road", "/rəʊd/", "con đường", "n", "Cars are on the road.", "🛣️"],
      ["sand", "/sænd/", "cát", "n", "I sit on the warm sand.", "🏜️"],
      ["sea", "/siː/", "biển", "n", "Fish swim in the sea.", "🌊"],
      ["shell", "/ʃel/", "vỏ sò", "n", "I found a white shell.", "🐚"],
      ["ship", "/ʃɪp/", "tàu thủy", "n", "The ship is on the sea.", "🚢"],
      ["shop", "/ʃɒp/", "cửa hàng", "n", "Mum is in the shop.", "🏪"],
      ["street", "/striːt/", "đường phố", "n", "A bus is on the street.", "🏙️"],
      ["sun", "/sʌn/", "mặt trời", "n", "The sun is hot today.", "☀️"],
      ["town", "/taʊn/", "thị trấn", "n", "There is a park in town.", "🏘️"],
      ["tree", "/triː/", "cái cây", "n", "A bird sits in the tree.", "🌳"],
      ["water", "/ˈwɔː.tər/", "nước", "n", "The boat is on the water.", "💧"],
    ],
    sentences: [
      ["I go to school [by] bus.", "Tớ đi học bằng xe buýt."],
      ["Look at [that] big ship!", "Nhìn chiếc tàu thủy lớn kia kìa!"],
      ["We are [at] the beach.", "Chúng tớ đang ở bãi biển."],
      ["My dad [drives] a red car.", "Bố tớ lái một chiếc xe hơi màu đỏ."],
      ["There are many flowers in the [park].", "Có nhiều hoa trong công viên."],
      ["A small [shell] is on the sand.", "Một chiếc vỏ sò nhỏ nằm trên cát."],
    ],
  },
  {
    id: "u13-actions",
    title: "Unit 13: Daily Actions",
    emoji: "🏃",
    color: "from-indigo-500 to-violet-600",
    tuples: [
      ["ask", "/ɑːsk/", "hỏi", "v", "Ask your teacher.", "🙋"],
      ["clap", "/klæp/", "vỗ tay", "v", "Clap your hands!", "👏"],
      ["clean", "/kliːn/", "lau dọn", "v", "Clean the board.", "🧹"],
      ["close", "/kləʊz/", "đóng lại", "v", "Close the door.", "🚪"],
      ["count", "/kaʊnt/", "đếm", "v", "Count the apples.", "🔢"],
      ["dance", "/dɑːns/", "nhảy múa", "v", "We like to dance.", "💃"],
      ["drink", "/drɪŋk/", "uống", "v", "Drink some water.", "🥤"],
      ["eat", "/iːt/", "ăn", "v", "Eat your lunch.", "🍽️"],
      ["find", "/faɪnd/", "tìm thấy", "v", "Find the red ball.", "🔍"],
      ["get", "/ɡet/", "lấy / nhận", "v", "Get your bag.", "🎒"],
      ["give", "/ɡɪv/", "đưa cho", "v", "Give me a pen.", "🤲"],
      ["go", "/ɡəʊ/", "đi", "v", "Let's go home.", "🚶"],
      ["listen", "/ˈlɪs.ən/", "lắng nghe", "v", "Listen carefully.", "👂"],
      ["look", "/lʊk/", "nhìn", "v", "Look at me!", "👀"],
      ["open", "/ˈəʊ.pən/", "mở ra", "v", "Open the window.", "🪟"],
      ["point", "/pɔɪnt/", "chỉ tay", "v", "Point to the cat.", "👉"],
      ["run", "/rʌn/", "chạy", "v", "Don't run in class!", "🏃"],
      ["see", "/siː/", "nhìn thấy", "v", "I can see a bird.", "👁️"],
      ["show", "/ʃəʊ/", "cho xem", "v", "Show me your book.", "📖"],
      ["sit", "/sɪt/", "ngồi", "v", "Sit down, please.", "🪑"],
      ["sleep", "/sliːp/", "ngủ", "v", "The baby sleeps.", "😴"],
      ["stand", "/stænd/", "đứng", "v", "Stand up, please.", "🧍"],
      ["talk", "/tɔːk/", "nói chuyện", "v", "Talk to your friend.", "🗣️"],
      ["walk", "/wɔːk/", "đi bộ", "v", "Walk to school.", "🚶"],
      ["wash", "/wɒʃ/", "rửa", "v", "Wash your hands.", "🧼"],
      ["watch", "/wɒtʃ/", "xem", "v", "Watch TV at home.", "📺"],
      ["wave", "/weɪv/", "vẫy tay", "v", "Wave goodbye!", "👋"],
      ["wear", "/weər/", "mặc / đội / đeo", "v", "Wear a yellow hat.", "🧢"],
    ],
    sentences: [
      ["She is [dancing] now.", "Cô ấy đang nhảy múa."],
      ["What [are] you doing?", "Bạn đang làm gì vậy?"],
      ["[Don't] run in the classroom!", "Đừng chạy trong lớp học nhé!"],
      ["He is [drinking] milk.", "Cậu ấy đang uống sữa."],
      ["[Wave] goodbye to your friends.", "Vẫy tay chào tạm biệt bạn bè nào."],
      ["Please [stand] up and clap.", "Mời đứng dậy và vỗ tay."],
    ],
  },
  {
    id: "u14-adjectives",
    title: "Unit 14: Adjectives",
    emoji: "⭐",
    color: "from-amber-500 to-rose-500",
    tuples: [
      ["angry", "/ˈæŋ.ɡri/", "tức giận", "adj", "The monster is angry.", "😠"],
      ["beautiful", "/ˈbjuː.tɪ.fəl/", "xinh đẹp", "adj", "It is a beautiful flower.", "🌺"],
      ["big", "/bɪɡ/", "to lớn", "adj", "The elephant is big.", "🐘"],
      ["clean", "/kliːn/", "sạch sẽ", "adj", "My shoes are clean.", "✨"],
      ["closed", "/kləʊzd/", "đang đóng", "adj", "The shop is closed.", "🔒"],
      ["cool", "/kuːl/", "ngầu / mát mẻ", "adj", "Your bike is cool!", "😎"],
      ["dirty", "/ˈdɜː.ti/", "bẩn", "adj", "The dog is dirty.", "💩"],
      ["favourite", "/ˈfeɪ.vər.ɪt/", "yêu thích nhất", "adj", "Blue is my favourite colour.", "❤️"],
      ["funny", "/ˈfʌn.i/", "vui nhộn / buồn cười", "adj", "That monkey is funny.", "🤣"],
      ["good", "/ɡʊd/", "tốt / giỏi", "adj", "You are a good student.", "👍"],
      ["great", "/ɡreɪt/", "tuyệt vời", "adj", "Great job!", "🌟"],
      ["happy", "/ˈhæp.i/", "vui vẻ", "adj", "She is very happy.", "😄"],
      ["long", "/lɒŋ/", "dài", "adj", "The snake is long.", "〰️"],
      ["new", "/njuː/", "mới", "adj", "This is my new bag.", "🆕"],
      ["nice", "/naɪs/", "dễ thương / đẹp", "adj", "Have a nice day!", "🙂"],
      ["old", "/əʊld/", "cũ / già", "adj", "Grandpa is old.", "👴"],
      ["open", "/ˈəʊ.pən/", "đang mở", "adj", "The door is open.", "🔓"],
      ["right", "/raɪt/", "đúng / bên phải", "adj", "That is the right answer.", "✅"],
      ["sad", "/sæd/", "buồn", "adj", "The boy is sad.", "😢"],
      ["scary", "/ˈskeə.ri/", "đáng sợ", "adj", "Spiders are scary.", "😱"],
      ["short", "/ʃɔːt/", "ngắn / thấp", "adj", "He has short hair.", "📏"],
      ["silly", "/ˈsɪl.i/", "ngớ ngẩn / hài hước", "adj", "What a silly hat!", "🤪"],
      ["small", "/smɔːl/", "nhỏ bé", "adj", "The mouse is small.", "🐭"],
      ["ugly", "/ˈʌɡ.li/", "xấu xí", "adj", "That monster is ugly.", "👹"],
      ["young", "/jʌŋ/", "trẻ / nhỏ tuổi", "adj", "The baby is young.", "👶"],
    ],
    sentences: [
      ["The elephant is [very] big.", "Con voi rất to lớn."],
      ["It [isn't] big, it's small.", "Nó không to đâu, nó nhỏ."],
      ["The clown is [funny] and happy.", "Chú hề vui nhộn và hạnh phúc."],
      ["My hands are [clean] now.", "Tay tớ bây giờ sạch rồi."],
      ["That is a [beautiful] painting.", "Đó là một bức tranh đẹp."],
      ["Are you [happy] today?", "Hôm nay bạn có vui không?"],
    ],
  },
  {
    id: "u15-prepositions",
    title: "Unit 15: Prepositions & Time",
    emoji: "⏰",
    color: "from-cyan-600 to-indigo-600",
    tuples: [
      ["behind", "/bɪˈhaɪnd/", "phía sau", "prep", "The dog is behind the tree.", "⬅️"],
      ["between", "/bɪˈtwiːn/", "ở giữa", "prep", "I sit between Ben and Anna.", "↔️"],
      ["in", "/ɪn/", "bên trong", "prep", "The pen is in the bag.", "📥"],
      ["in front of", "/ɪn frʌnt əv/", "phía trước", "prep", "She stands in front of the door.", "➡️"],
      ["next to", "/ˈnekst tuː/", "bên cạnh", "prep", "The cat is next to the box.", "🔜"],
      ["on", "/ɒn/", "ở trên", "prep", "The book is on the table.", "⬆️"],
      ["under", "/ˈʌn.dər/", "ở dưới", "prep", "The ball is under the chair.", "⬇️"],
      ["morning", "/ˈmɔː.nɪŋ/", "buổi sáng", "n", "Good morning!", "🌅"],
      ["afternoon", "/ˌɑːf.təˈnuːn/", "buổi chiều", "n", "Good afternoon!", "☀️"],
      ["evening", "/ˈiːv.nɪŋ/", "buổi tối", "n", "We watch TV in the evening.", "🌆"],
      ["night", "/naɪt/", "ban đêm", "n", "Good night!", "🌙"],
      ["day", "/deɪ/", "ngày", "n", "Have a nice day.", "📅"],
      ["today", "/təˈdeɪ/", "hôm nay", "n", "Today is Friday.", "🗓️"],
      ["birthday", "/ˈbɜːθ.deɪ/", "sinh nhật", "n", "Happy birthday to you!", "🎂"],
      ["year", "/jɪər/", "năm", "n", "I am seven years old.", "📆"],
      ["week", "/wiːk/", "tuần", "n", "There are seven days in a week.", "7️⃣"],
      ["now", "/naʊ/", "bây giờ", "n", "Let's play now!", "⚡"],
      ["here", "/hɪər/", "ở đây", "n", "Come here, please.", "📍"],
    ],
    sentences: [
      ["The cat is [under] the bed.", "Con mèo ở dưới gầm giường."],
      ["The bag is [next to] the desk.", "Cái cặp ở bên cạnh bàn học."],
      ["In the [morning], I go to school.", "Vào buổi sáng, tớ đi học."],
      ["The ball is [between] the two chairs.", "Quả bóng ở giữa hai cái ghế."],
      ["Today is my [birthday]!", "Hôm nay là sinh nhật của tớ!"],
      ["The dog is [behind] the sofa.", "Con chó ở phía sau ghế sofa."],
    ],
  },
];

// Ngân hàng câu Grammar Spotter (câu đúng vs lỗi sai kinh điển Starters)
const GRAMMAR_DUEL_BANK = [
  {
    text: "There is two cats under the table.",
    isCorrect: false,
    fix: "There are two cats under the table.",
    explain: "Số nhiều (two cats) phải dùng 'There are', không dùng 'There is'.",
  },
  {
    text: "There are five red apples in the bag.",
    isCorrect: true,
    fix: "There are five red apples in the bag.",
    explain: "Chính xác! 'Five red apples' là số nhiều nên dùng 'There are'.",
  },
  {
    text: "She can swimming in the sea.",
    isCorrect: false,
    fix: "She can swim in the sea.",
    explain: "Sau động từ khuyết thiếu 'can' luôn dùng động từ nguyên mẫu (swim).",
  },
  {
    text: "A frog can jump very high.",
    isCorrect: true,
    fix: "A frog can jump very high.",
    explain: "Chính xác! 'can + jump' đúng cấu trúc.",
  },
  {
    text: "He is wear a yellow hat.",
    isCorrect: false,
    fix: "He is wearing a yellow hat.",
    explain: "Thì hiện tại tiếp diễn phải có 'is + V-ing' (is wearing).",
  },
  {
    text: "Mum is cooking in the kitchen.",
    isCorrect: true,
    fix: "Mum is cooking in the kitchen.",
    explain: "Chính xác! 'is cooking' là thì hiện tại tiếp diễn đúng.",
  },
  {
    text: "This are my new shoes.",
    isCorrect: false,
    fix: "These are my new shoes.",
    explain: "Số nhiều (shoes + are) phải dùng 'These are', không dùng 'This are'.",
  },
  {
    text: "These are brown boots.",
    isCorrect: true,
    fix: "These are brown boots.",
    explain: "Chính xác! 'These are' đi với danh từ số nhiều 'boots'.",
  },
  {
    text: "I has got a small dog.",
    isCorrect: false,
    fix: "I have got a small dog.",
    explain: "Chủ ngữ 'I / You / We / They' đi với 'have got', không dùng 'has got'.",
  },
  {
    text: "The elephant has got big ears.",
    isCorrect: true,
    fix: "The elephant has got big ears.",
    explain: "Chính xác! Chủ ngữ số ít 'The elephant' đi với 'has got'.",
  },
  {
    text: "I see an tiger at the zoo.",
    isCorrect: false,
    fix: "I see a tiger at the zoo.",
    explain: "'tiger' bắt đầu bằng phụ âm /t/ nên dùng 'a', không dùng 'an'.",
  },
  {
    text: "She is eating an orange.",
    isCorrect: true,
    fix: "She is eating an orange.",
    explain: "Chính xác! 'orange' bắt đầu bằng nguyên âm /ɒ/ nên dùng 'an'.",
  },
  {
    text: "Do you likes ice cream?",
    isCorrect: false,
    fix: "Do you like ice cream?",
    explain: "Sau 'Do you...' luôn dùng động từ nguyên mẫu 'like' (bỏ -s).",
  },
  {
    text: "My favourite toy are a robot.",
    isCorrect: false,
    fix: "My favourite toy is a robot.",
    explain: "'My favourite toy' là số ít nên dùng 'is', không dùng 'are'.",
  },
  {
    text: "The cat is sitting on the sofa.",
    isCorrect: true,
    fix: "The cat is sitting on the sofa.",
    explain: "Chính xác! 'is sitting on the sofa' đúng cả thì lẫn giới từ.",
  },
  {
    text: "How many bird are there?",
    isCorrect: false,
    fix: "How many birds are there?",
    explain: "Sau 'How many' luôn phải là danh từ số nhiều (birds).",
  },
];

// Chuyển đổi RAW_UNITS thành đối tượng Unit chuẩn
const BUILT_IN_UNITS = RAW_UNITS.map((u) => ({
  id: u.id,
  title: u.title,
  emoji: u.emoji,
  color: u.color,
  isCustom: false,
  items: u.tuples.map((t, idx) => ({
    id: `${u.id}-w-${idx}`,
    word: t[0],
    ipa: t[1] || "",
    meaning: t[2] || "",
    pos: t[3] || "n",
    sentence: t[4] || "",
    emoji: t[5] || "📝",
  })),
  sentences: u.sentences.map((s, idx) => ({
    id: `${u.id}-s-${idx}`,
    text: s[0],
    meaning: s[1] || "",
  })),
}));

// ============================================================================
// 3. TIỆN ÍCH CHUNG: AUDIO SFX, WEB SPEECH BrE, PARSER, SHARE, SHUFFLE
// ============================================================================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cleanSentence(bracketed) {
  return (bracketed || "").replace(/\[([^\]]+)\]/g, "$1");
}

function extractBlankParts(bracketed) {
  const match = (bracketed || "").match(/\[([^\]]+)\]/);
  if (!match) return null;
  const answer = match[1].trim();
  const prompt = bracketed.replace(/\[[^\]]+\]/, "______");
  return { prompt, answer, full: cleanSentence(bracketed) };
}

function buildGrammarFrameSentence(item) {
  const w = item.word;
  const pos = item.pos || "n";
  if (pos === "adj") return `It is ${w}.`;
  if (pos === "num") return `This number is ${w}.`;
  if (pos === "v") return `The action is "${w}".`;
  if (pos === "prep") return `The preposition is "${w}".`;
  if (/^(glasses|jeans|shorts|trousers|boots|clothes|chips|meatballs|teeth|feet)$/i.test(w)) {
    return `These are ${w}.`;
  }
  if (/^(milk|water|bread|rice|juice|chocolate|lemonade|meat|fruit|hair|sand|grass|music|breakfast|lunch|dinner|homework|fishing|badminton|tennis|baseball|basketball|football|hockey|table tennis)$/i.test(w)) {
    return `This is ${w}.`;
  }
  const article = /^[aeiou]/i.test(w) ? "an" : "a";
  return `This is ${article} ${w}.`;
}

// Web Audio API (100% offline SFX)
let sharedAudioCtx = null;
function getAudioCtx() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
  if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume().catch(() => {});
  return sharedAudioCtx;
}

function playSound(type, enabled) {
  if (!enabled) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (type === "click" || type === "tick") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(type === "tick" ? 680 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.045);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === "pop") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "correct") {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.12, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.24);
      });
    } else if (type === "wrong") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.2);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === "powerup" || type === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.13, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.32);
      });
    } else if (type === "timeout") {
      [440, 440, 349.23].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now + i * 0.16);
        gain.gain.setValueAtTime(0.07, now + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.16);
        osc.stop(now + i * 0.16 + 0.15);
      });
    }
  } catch {
    // Bỏ qua nếu bị chặn
  }
}

// Web Speech API (an toàn offline)
function speakText(text, settings, rateOverride) {
  if (!settings.soundEnabled) return;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = rateOverride || 0.94;
    utter.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices() || [];
    const pref = settings.voiceAccent || "en-GB";
    const exact = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(pref.toLowerCase()));
    const fallback = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
    utter.voice = exact || fallback || null;
    utter.lang = utter.voice ? utter.voice.lang : pref;
    window.speechSynthesis.speak(utter);
  } catch {
    // Không ném lỗi
  }
}

// Smart Parser: word | meaning | sentence | emoji | /ipa/
function parseVocabText(rawText) {
  const lines = (rawText || "").split(/\r?\n/);
  const items = [];
  const errors = [];
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parts = [];
    if (trimmed.includes("\t")) parts = trimmed.split("\t");
    else if (trimmed.includes("|")) parts = trimmed.split("|");
    else if (trimmed.includes(" - ")) parts = trimmed.split(" - ");
    else parts = [trimmed];
    parts = parts.map((p) => p.trim());
    const word = parts[0] || "";
    if (!word || !/[a-zA-Z]/.test(word)) {
      errors.push({ line: idx + 1, reason: "Thiếu từ tiếng Anh hợp lệ.", raw: trimmed });
      return;
    }
    items.push({
      id: `v-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      word,
      meaning: parts[1] || "",
      sentence: parts[2] || `This is ${/^[aeiou]/i.test(word) ? "an" : "a"} ${word}.`,
      emoji: parts[3] || "📝",
      ipa: parts[4] || "",
      pos: "n",
    });
  });
  return { items, errors };
}

function parseSentenceText(rawText) {
  const lines = (rawText || "").split(/\r?\n/);
  const sentences = [];
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const parts = (trimmed.includes("\t") ? trimmed.split("\t") : trimmed.split("|")).map((p) => p.trim());
    if (!parts[0] || !/[a-zA-Z]/.test(parts[0])) return;
    sentences.push({
      id: `s-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      text: parts[0],
      meaning: parts[1] || "",
    });
  });
  return sentences;
}

// UTF-8 Base64 Share
function encodeUnitToHash(unit) {
  const payload = {
    t: unit.title,
    e: unit.emoji || "📘",
    i: unit.items.map((it) => [it.word, it.ipa || "", it.meaning || "", it.pos || "n", it.sentence || "", it.emoji || "📝"]),
    s: (unit.sentences || []).map((st) => [st.text, st.meaning || ""]),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeUnitFromHash(hashStr) {
  try {
    const clean = (hashStr || "").replace(/^#/, "");
    if (!clean.startsWith("data=")) return null;
    let b64 = clean.slice(5).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.i) || parsed.i.length === 0) return null;
    return {
      id: `shared-${Date.now()}`,
      title: parsed.t || "Bài chia sẻ",
      emoji: parsed.e || "📘",
      color: "from-indigo-500 to-sky-600",
      isCustom: true,
      items: parsed.i.map((a, idx) => ({
        id: `sh-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        word: a[0] || "",
        ipa: a[1] || "",
        meaning: a[2] || "",
        pos: a[3] || "n",
        sentence: a[4] || "",
        emoji: a[5] || "📝",
      })),
      sentences: Array.isArray(parsed.s)
        ? parsed.s.map((s, idx) => ({ id: `shs-${idx}`, text: s[0] || "", meaning: s[1] || "" }))
        : [],
    };
  } catch {
    return null;
  }
}

// ============================================================================
// 4. HIỆU ỨNG PHÁO HOA CONFETTI CSS (KHÔNG THƯ VIỆN NGOÀI)
// ============================================================================
function ConfettiBurst({ active }) {
  if (!active) return null;
  const pieces = ["#6366F1", "#10B981", "#F59E0B", "#EC4899", "#0EA5E9", "#F43F5E"];
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 28 }).map((_, i) => (
        <span
          key={i}
          className="absolute top-0 h-3 w-2 rounded-sm confetti-fall"
          style={{
            left: `${(i * 3.6) % 100}%`,
            backgroundColor: pieces[i % pieces.length],
            animationDelay: `${(i % 7) * 0.08}s`,
            animationDuration: `${1.6 + (i % 4) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}

// ============================================================================
// 5. GAME 1: FLASHCARDS PRO (3D FLIP + IPA + 0.6x AUDIO + AUTO-PLAY)
// ============================================================================
function FlashcardsProGame({ items, unit, settings, masteryMap, onMarkWord, onRoundComplete }) {
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const deck = useMemo(() => {
    if (!onlyUnmastered) return items;
    const un = items.filter((it) => !masteryMap[it.id]);
    return un.length > 0 ? un : items;
  }, [items, masteryMap, onlyUnmastered]);

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const current = deck[index] || deck[0];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [onlyUnmastered]);

  useEffect(() => {
    if (!autoPlay || !current) return;
    const t = setInterval(() => {
      setFlipped((f) => {
        if (!f) {
          speakText(current.word, settings);
          return true;
        }
        setIndex((i) => (i + 1) % deck.length);
        return false;
      });
    }, 3200);
    return () => clearInterval(t);
  }, [autoPlay, current, deck.length, settings]);

  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        setFlipped(false);
        setIndex((i) => Math.min(deck.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setFlipped(false);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deck.length]);

  if (!current) return null;

  const isM = Boolean(masteryMap[current.id]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-600">
        <span>Thẻ {index + 1} / {deck.length}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOnlyUnmastered((v) => !v)}
            className={`rounded-xl px-3 py-1.5 border ${onlyUnmastered ? "bg-amber-100 border-amber-300 text-amber-900" : "bg-white border-slate-200 text-slate-600"}`}
          >
            {onlyUnmastered ? "Đang lọc: Từ chưa thuộc" : "Lọc từ chưa thuộc"}
          </button>
          <button
            onClick={() => setAutoPlay((a) => !a)}
            className={`rounded-xl px-3 py-1.5 border ${autoPlay ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-200 text-slate-700"}`}
          >
            {autoPlay ? "⏸ Dừng tự lật" : "▶ Auto-play"}
          </button>
        </div>
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1000">
        <button
          onClick={() => {
            playSound("click", settings.soundEnabled);
            setFlipped((f) => !f);
          }}
          className={`relative h-[360px] w-full transition-transform duration-500 transform-style-3d cursor-pointer text-center ${flipped ? "rotate-y-180" : ""}`}
        >
          {/* Mặt trước */}
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-indigo-200 bg-white p-8 shadow-xl backface-hidden">
            <span className="absolute top-4 left-5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase text-indigo-700 border border-indigo-200">
              {current.pos || "n"}
            </span>
            {isM && (
              <span className="absolute top-4 right-5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                ✓ Đã thuộc
              </span>
            )}
            <div className="mb-3 text-8xl sm:text-9xl">{current.emoji}</div>
            <div className="text-4xl font-black text-slate-900 sm:text-5xl">{current.word}</div>
            {settings.showIPA && current.ipa && (
              <div className="mt-2 rounded-xl bg-sky-50 px-4 py-1 text-lg font-bold tracking-wide text-sky-800 border border-sky-200">
                {current.ipa}
              </div>
            )}
            <span className="mt-4 text-xs font-semibold text-slate-400">Chạm hoặc nhấn Space để lật thẻ</span>
          </div>

          {/* Mặt sau */}
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 to-white p-8 shadow-xl backface-hidden rotate-y-180">
            <div className="mb-2 text-6xl">{current.emoji}</div>
            <div className="text-3xl font-black text-slate-900">{current.word}</div>
            {settings.showIPA && current.ipa && (
              <div className="mt-1 text-base font-bold text-sky-700">{current.ipa}</div>
            )}
            {settings.showL1Hint && current.meaning && (
              <div className="mt-3 rounded-2xl bg-amber-100 px-5 py-1.5 text-2xl font-extrabold text-amber-900">
                {current.meaning}
              </div>
            )}
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-white px-5 py-3 text-lg font-semibold text-slate-700 shadow-sm">
              "{current.sentence}"
            </div>
          </div>
        </button>
      </div>

      {/* Audio BrE controls */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button
          onClick={() => speakText(current.word, settings, 1.0)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-indigo-600 px-5 text-base font-extrabold text-white shadow hover:bg-indigo-700"
        >
          🔊 Đọc (1.0x)
        </button>
        <button
          onClick={() => speakText(current.word, settings, 0.6)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-100 px-5 text-base font-extrabold text-sky-900 hover:bg-sky-200"
        >
          🐢 Chậm (0.6x)
        </button>
        <button
          onClick={() => speakText(current.sentence || current.word, settings, 0.92)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-slate-100 px-4 text-sm font-bold text-slate-700 hover:bg-slate-200"
        >
          💬 Nghe cả câu
        </button>
      </div>

      {/* Navigation & Mastery */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <button
          disabled={index === 0}
          onClick={() => { setFlipped(false); setIndex((i) => i - 1); }}
          className="min-h-[48px] rounded-2xl bg-slate-200 px-4 font-bold text-slate-700 disabled:opacity-40"
        >
          ← Trước
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => {
              onMarkWord(unit.id, current.id, false);
              playSound("click", settings.soundEnabled);
              if (index + 1 < deck.length) { setFlipped(false); setIndex((i) => i + 1); }
            }}
            className="min-h-[48px] rounded-2xl border border-amber-300 bg-amber-100 px-4 font-extrabold text-amber-900 hover:bg-amber-200"
          >
            ↻ Cần ôn
          </button>
          <button
            onClick={() => {
              onMarkWord(unit.id, current.id, true);
              playSound("correct", settings.soundEnabled);
              if (index + 1 < deck.length) { setFlipped(false); setIndex((i) => i + 1); }
              else onRoundComplete({ score: deck.length * 10, correct: deck.length, total: deck.length });
            }}
            className="min-h-[48px] rounded-2xl bg-emerald-600 px-5 font-extrabold text-white shadow hover:bg-emerald-700"
          >
            ✓ Đã thuộc
          </button>
        </div>
        <button
          disabled={index + 1 >= deck.length}
          onClick={() => { setFlipped(false); setIndex((i) => i + 1); }}
          className="min-h-[48px] rounded-2xl bg-slate-200 px-4 font-bold text-slate-700 disabled:opacity-40"
        >
          Sau →
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 6. GAME 2: MYSTERY GRID (Ô CHỮ BÍ ẨN KIỂU BAAMBOOZLE — CỰC HOT)
// ============================================================================
function MysteryGridGame({ items, unit, settings, teams, activeTeamId, onTeamScoreChange, onSwapTeamScores, onNextTeam }) {
  const [gridSize, setGridSize] = useState(12);
  const [tiles, setTiles] = useState([]);
  const [openTile, setOpenTile] = useState(null);
  const [revealedAnswer, setRevealedAnswer] = useState(false);

  const initGrid = useCallback((size) => {
    const shuffled = shuffleArray(items);
    const powerups = [
      { kind: "bonus", title: "Ô May Mắn! +20 điểm", delta: 20, emoji: "🎁" },
      { kind: "double", title: "Nhân đôi số điểm đội!", emoji: "✨" },
      { kind: "swap", title: "Hoán đổi điểm với 1 đội khác!", emoji: "🔄" },
      { kind: "skip", title: "Mất lượt này rồi!", emoji: "😅" },
    ];
    const generated = Array.from({ length: size }).map((_, idx) => {
      if (idx === 2 || idx === 6 || idx === 9 || (size === 16 && idx === 13)) {
        const p = powerups[idx % powerups.length];
        return { id: idx + 1, opened: false, isPowerup: true, powerup: p };
      }
      const item = shuffled[idx % shuffled.length];
      return { id: idx + 1, opened: false, isPowerup: false, item, points: [10, 15, 20, 25][idx % 4] };
    });
    setTiles(generated);
    setOpenTile(null);
    setRevealedAnswer(false);
  }, [items]);

  useEffect(() => {
    initGrid(gridSize);
  }, [gridSize, initGrid]);

  const activeTeam = teams.find((t) => t.id === activeTeamId) || teams[0];

  const handleOpen = (tile) => {
    if (tile.opened) return;
    playSound(tile.isPowerup ? "powerup" : "click", settings.soundEnabled);
    setTiles((prev) => prev.map((t) => (t.id === tile.id ? { ...t, opened: true } : t)));
    setOpenTile(tile);
    setRevealedAnswer(false);
  };

  const applyPowerupAndClose = (targetSwapId) => {
    if (!openTile?.isPowerup) return;
    const p = openTile.powerup;
    if (p.kind === "bonus") onTeamScoreChange(activeTeam.id, p.delta);
    if (p.kind === "double") onTeamScoreChange(activeTeam.id, activeTeam.score || 10);
    if (p.kind === "swap" && targetSwapId) onSwapTeamScores(activeTeam.id, targetSwapId);
    playSound("correct", settings.soundEnabled);
    setOpenTile(null);
    onNextTeam();
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-600">Lượt của:</span>
          <span className={`rounded-full px-4 py-1 text-sm font-black text-white shadow ${activeTeam.badge}`}>
            {activeTeam.name} ({activeTeam.score}đ)
          </span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setGridSize(12)} className={`rounded-xl px-3 py-1.5 text-xs font-bold ${gridSize === 12 ? "bg-indigo-600 text-white" : "bg-white border"}`}>12 ô</button>
          <button onClick={() => setGridSize(16)} className={`rounded-xl px-3 py-1.5 text-xs font-bold ${gridSize === 16 ? "bg-indigo-600 text-white" : "bg-white border"}`}>16 ô</button>
          <button onClick={() => initGrid(gridSize)} className="rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800">↺ Tạo bảng mới</button>
        </div>
      </div>

      <div className={`grid gap-3 ${gridSize === 16 ? "grid-cols-4" : "grid-cols-3 sm:grid-cols-4"}`}>
        {tiles.map((t) => (
          <button
            key={t.id}
            disabled={t.opened}
            onClick={() => handleOpen(t)}
            className={`flex min-h-[100px] sm:min-h-[120px] items-center justify-center rounded-3xl text-3xl font-black transition ${
              t.opened
                ? "bg-slate-200 text-slate-400 border-2 border-dashed border-slate-300"
                : "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg hover:scale-[1.03] active:scale-95"
            }`}
          >
            {t.opened ? (t.isPowerup ? t.powerup.emoji : "✓") : t.id}
          </button>
        ))}
      </div>

      {openTile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl bg-white p-7 text-center shadow-2xl">
            {openTile.isPowerup ? (
              <>
                <div className="mb-3 text-7xl animate-bounce">{openTile.powerup.emoji}</div>
                <h3 className="text-3xl font-black text-indigo-700">{openTile.powerup.title}</h3>
                {openTile.powerup.kind === "swap" ? (
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    {teams.filter((t) => t.id !== activeTeam.id).map((other) => (
                      <button
                        key={other.id}
                        onClick={() => applyPowerupAndClose(other.id)}
                        className="rounded-2xl bg-indigo-600 py-3 font-extrabold text-white hover:bg-indigo-700"
                      >
                        Đổi với {other.name} ({other.score}đ)
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    onClick={() => applyPowerupAndClose()}
                    className="mt-6 rounded-2xl bg-emerald-600 px-8 py-3 text-lg font-extrabold text-white shadow hover:bg-emerald-700"
                  >
                    Áp dụng & Tiếp tục
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="mb-2 inline-block rounded-full bg-amber-100 px-4 py-1 text-sm font-black text-amber-800">
                  Ô số {openTile.id} • +{openTile.points} điểm
                </div>
                <div className="my-3 text-8xl">{openTile.item.emoji}</div>
                {settings.showL1Hint && (
                  <div className="text-lg font-bold text-slate-600">Nghĩa: {openTile.item.meaning}</div>
                )}
                {!revealedAnswer ? (
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      onClick={() => speakText(openTile.item.word, settings)}
                      className="rounded-2xl bg-sky-100 px-5 py-3 font-bold text-sky-900"
                    >
                      🔊 Nghe gợi ý
                    </button>
                    <button
                      onClick={() => {
                        setRevealedAnswer(true);
                        speakText(openTile.item.word, settings);
                      }}
                      className="rounded-2xl bg-indigo-600 px-7 py-3 font-extrabold text-white shadow hover:bg-indigo-700"
                    >
                      Hiện đáp án
                    </button>
                  </div>
                ) : (
                  <div className="mt-4">
                    <div className="text-4xl font-black text-slate-900">{openTile.item.word}</div>
                    {settings.showIPA && openTile.item.ipa && (
                      <div className="mt-1 text-lg font-bold text-sky-700">{openTile.item.ipa}</div>
                    )}
                    <div className="mt-5 flex justify-center gap-3">
                      <button
                        onClick={() => {
                          onTeamScoreChange(activeTeam.id, openTile.points);
                          playSound("correct", settings.soundEnabled);
                          setOpenTile(null);
                          onNextTeam();
                        }}
                        className="rounded-2xl bg-emerald-600 px-6 py-3 font-extrabold text-white hover:bg-emerald-700"
                      >
                        ✓ Đúng (+{openTile.points}đ)
                      </button>
                      <button
                        onClick={() => {
                          playSound("wrong", settings.soundEnabled);
                          setOpenTile(null);
                          onNextTeam();
                        }}
                        className="rounded-2xl bg-rose-500 px-6 py-3 font-extrabold text-white hover:bg-rose-600"
                      >
                        ✗ Chưa đúng
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. GAME 3: BALLOON POP (ĐẬP BÓNG TỪ VỰNG — HOT)
// ============================================================================
const BALLOON_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EC4899", "#0EA5E9", "#8B5CF6"];

function BalloonPopGame({ items, allItems, settings, onActiveTeamScore, onRoundComplete }) {
  const [deck] = useState(() => shuffleArray(items));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [poppedId, setPoppedId] = useState(null);
  const current = deck[idx];

  const balloons = useMemo(() => {
    if (!current) return [];
    const distractors = shuffleArray(allItems.filter((it) => it.id !== current.id)).slice(0, 3);
    return shuffleArray([current, ...distractors]).map((item, i) => ({
      ...item,
      color: BALLOON_COLORS[(idx + i) % BALLOON_COLORS.length],
      delay: `${i * 0.25}s`,
    }));
  }, [allItems, current, idx]);

  useEffect(() => {
    if (current) speakText(current.word, settings);
  }, [current, settings]);

  const handlePop = (b) => {
    if (poppedId) return;
    setPoppedId(b.id);
    if (b.id === current.id) {
      playSound("pop", settings.soundEnabled);
      const nextCombo = combo + 1;
      const pts = 10 * Math.min(3, nextCombo);
      setCombo(nextCombo);
      setScore((s) => s + pts);
      onActiveTeamScore(pts);
      setTimeout(() => {
        setPoppedId(null);
        if (idx + 1 >= deck.length) {
          playSound("win", settings.soundEnabled);
          onRoundComplete({ score: score + pts, correct: idx + 1, total: deck.length });
        } else setIdx((i) => i + 1);
      }, 420);
    } else {
      playSound("wrong", settings.soundEnabled);
      setCombo(0);
      setTimeout(() => setPoppedId(null), 350);
    }
  };

  if (!current) return null;

  return (
    <div className="mx-auto max-w-4xl rounded-3xl border border-sky-200 bg-gradient-to-b from-sky-100 via-white to-indigo-50 p-6 shadow-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-700">
        <span>Mục tiêu {idx + 1} / {deck.length}</span>
        <div className="flex items-center gap-3">
          {combo > 1 && <span className="rounded-full bg-amber-400 px-3 py-0.5 text-xs font-black text-slate-900">🔥 COMBO x{Math.min(3, combo)}</span>}
          <span className="text-indigo-700 font-black">Điểm: {score}</span>
        </div>
      </div>

      <div className="mb-6 rounded-2xl bg-white p-4 text-center shadow border border-sky-100">
        <div className="flex items-center justify-center gap-3">
          <span className="text-4xl">{current.emoji}</span>
          {settings.showL1Hint && current.meaning && (
            <span className="text-2xl font-black text-slate-900">{current.meaning}</span>
          )}
          <button
            onClick={() => speakText(current.word, settings)}
            className="rounded-xl bg-sky-600 px-3.5 py-2 text-white font-bold hover:bg-sky-700"
          >
            🔊 Nghe
          </button>
        </div>
        {settings.showIPA && current.ipa && (
          <div className="mt-1 text-base font-bold text-sky-700">{current.ipa}</div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 py-4">
        {balloons.map((b) => {
          const isPopping = poppedId === b.id;
          return (
            <button
              key={b.id}
              onClick={() => handlePop(b)}
              style={{ animationDelay: b.delay }}
              className={`group flex flex-col items-center transition-all ${isPopping ? "scale-125 opacity-0 duration-300" : "float-balloon"}`}
            >
              <div
                style={{ backgroundColor: b.color }}
                className="flex h-36 w-28 sm:h-40 sm:w-32 items-center justify-center rounded-full text-center text-white shadow-xl border-4 border-white/40 group-hover:scale-105 transition px-2"
              >
                <span className="text-xl font-black leading-tight break-words">{b.word}</span>
              </div>
              <div className="h-10 w-0.5 bg-slate-400/70" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 8. GAME 4: WORD SCRAMBLE
// ============================================================================
function WordScrambleGame({ items, settings, onActiveTeamScore, onRoundComplete }) {
  const [deck] = useState(() => shuffleArray(items));
  const [idx, setIdx] = useState(0);
  const [pool, setPool] = useState([]);
  const [placed, setPlaced] = useState({});
  const [status, setStatus] = useState("playing");
  const [score, setScore] = useState(0);

  const current = deck[idx];
  const editable = useMemo(() => {
    if (!current) return [];
    const arr = [];
    for (let i = 0; i < current.word.length; i++) {
      if (current.word[i] !== " " && current.word[i] !== "-") arr.push(i);
    }
    return arr;
  }, [current]);

  useEffect(() => {
    if (!current) return;
    const chars = editable.map((i) => ({ id: `${i}-${Math.random()}`, char: current.word[i].toUpperCase() }));
    setPool(shuffleArray(chars));
    setPlaced({});
    setStatus("playing");
  }, [current, editable]);

  const placeTile = (tile) => {
    if (status !== "playing") return;
    const slot = editable.find((i) => !placed[i]);
    if (slot === undefined) return;
    playSound("click", settings.soundEnabled);
    const next = { ...placed, [slot]: tile };
    setPlaced(next);
    setPool((p) => p.filter((x) => x.id !== tile.id));
    if (editable.every((i) => next[i])) {
      const typed = editable.map((i) => next[i].char).join("").toLowerCase();
      const target = editable.map((i) => current.word[i]).join("").toLowerCase();
      if (typed === target) {
        playSound("correct", settings.soundEnabled);
        speakText(current.word, settings);
        setScore((s) => s + 10);
        onActiveTeamScore(10);
        setStatus("correct");
      } else {
        playSound("wrong", settings.soundEnabled);
        setStatus("wrong");
        setTimeout(() => setStatus("playing"), 550);
      }
    }
  };

  if (!current) return null;

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg">
      <div className="mb-3 flex justify-between text-sm font-bold text-slate-600">
        <span>Từ {idx + 1} / {deck.length}</span>
        <span className="text-indigo-700 font-black">Điểm: {score}</span>
      </div>
      <div className="text-7xl">{current.emoji}</div>
      {settings.showIPA && current.ipa && <div className="mt-1 text-base font-bold text-sky-700">{current.ipa}</div>}
      {settings.showL1Hint && current.meaning && <div className="mt-1 text-lg font-bold text-amber-700">{current.meaning}</div>}
      <button onClick={() => speakText(current.word, settings)} className="mt-3 rounded-xl bg-indigo-100 px-4 py-1.5 text-sm font-bold text-indigo-800">
        🔊 Nghe từ
      </button>

      <div className="my-5 flex flex-wrap justify-center gap-2">
        {current.word.split("").map((ch, i) => {
          if (ch === " ") return <div key={i} className="w-5" />;
          if (ch === "-") return <div key={i} className="text-2xl font-black text-slate-400">-</div>;
          const t = placed[i];
          return (
            <button
              key={i}
              onClick={() => {
                if (!t || status === "correct") return;
                const copy = { ...placed };
                delete copy[i];
                setPlaced(copy);
                setPool((p) => [...p, t]);
              }}
              className={`h-14 w-11 rounded-2xl border-b-4 text-2xl font-black transition ${
                status === "correct" ? "bg-emerald-500 border-emerald-700 text-white" :
                t ? "bg-indigo-600 border-indigo-800 text-white" : "bg-slate-100 border-slate-300 text-slate-300"
              }`}
            >
              {t ? t.char : "_"}
            </button>
          );
        })}
      </div>

      {status === "correct" ? (
        <button
          onClick={() => {
            if (idx + 1 >= deck.length) onRoundComplete({ score, correct: deck.length, total: deck.length });
            else setIdx((i) => i + 1);
          }}
          className="rounded-2xl bg-emerald-600 px-8 py-3 text-lg font-extrabold text-white shadow hover:bg-emerald-700"
        >
          {idx + 1 >= deck.length ? "Hoàn thành!" : "Từ tiếp theo →"}
        </button>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          {pool.map((t) => (
            <button
              key={t.id}
              onClick={() => placeTile(t)}
              className="h-14 w-11 rounded-2xl border-b-4 border-slate-300 bg-slate-50 text-2xl font-black text-slate-800 hover:bg-indigo-50"
            >
              {t.char}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. GAME 5: MATCHING PAIRS (2 CHẾ ĐỘ: EMOJI↔TỪ & IPA | TỪ↔NGHĨA)
// ============================================================================
function MatchingPairsGame({ items, settings, onActiveTeamScore, onRoundComplete }) {
  const [mode, setMode] = useState("emoji"); // "emoji" | "meaning"
  const [waveItems] = useState(() => shuffleArray(items).slice(0, 6));
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const lockRef = useRef(false);

  useEffect(() => {
    const deck = [];
    waveItems.forEach((it) => {
      deck.push({ cid: `a-${it.id}`, pid: it.id, kind: "word", item: it });
      deck.push({ cid: `b-${it.id}`, pid: it.id, kind: mode, item: it });
    });
    setCards(shuffleArray(deck));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  }, [mode, waveItems]);

  const onFlip = (c) => {
    if (lockRef.current || flipped.includes(c.cid) || matched.includes(c.pid)) return;
    playSound("click", settings.soundEnabled);
    if (c.kind === "word") speakText(c.item.word, settings);
    const next = [...flipped, c.cid];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      lockRef.current = true;
      const c1 = cards.find((x) => x.cid === next[0]);
      const c2 = cards.find((x) => x.cid === next[1]);
      if (c1 && c2 && c1.pid === c2.pid) {
        setTimeout(() => {
          playSound("correct", settings.soundEnabled);
          setMatched((m) => {
            const nm = [...m, c1.pid];
            if (nm.length === waveItems.length) {
              playSound("win", settings.soundEnabled);
              onActiveTeamScore(20);
              onRoundComplete({ score: waveItems.length * 10, correct: waveItems.length, total: waveItems.length });
            }
            return nm;
          });
          setFlipped([]);
          lockRef.current = false;
        }, 320);
      } else {
        setTimeout(() => {
          playSound("wrong", settings.soundEnabled);
          setFlipped([]);
          lockRef.current = false;
        }, 650);
      }
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button onClick={() => setMode("emoji")} className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${mode === "emoji" ? "bg-indigo-600 text-white" : "bg-white border"}`}>Emoji ↔ Từ & IPA</button>
          <button onClick={() => setMode("meaning")} className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${mode === "meaning" ? "bg-indigo-600 text-white" : "bg-white border"}`}>Từ ↔ Nghĩa VN</button>
        </div>
        <span className="text-sm font-bold text-slate-600">Lượt lật: {moves} • Đã ghép: {matched.length}/{waveItems.length}</span>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cards.map((c) => {
          const open = flipped.includes(c.cid) || matched.includes(c.pid);
          return (
            <button
              key={c.cid}
              onClick={() => onFlip(c)}
              className={`flex min-h-[115px] flex-col items-center justify-center rounded-2xl border-2 p-2 text-center transition ${
                matched.includes(c.pid) ? "border-emerald-400 bg-emerald-50" :
                open ? "border-indigo-500 bg-white shadow-md" : "border-indigo-700 bg-indigo-600 text-white"
              }`}
            >
              {!open ? (
                <span className="text-3xl font-black">?</span>
              ) : c.kind === "word" ? (
                <>
                  <span className="text-lg font-black text-slate-900">{c.item.word}</span>
                  {settings.showIPA && c.item.ipa && <span className="text-xs font-bold text-sky-700">{c.item.ipa}</span>}
                </>
              ) : c.kind === "emoji" ? (
                <span className="text-5xl">{c.item.emoji}</span>
              ) : (
                <span className="text-sm font-extrabold text-amber-800">{c.item.meaning}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 10. GAME 6: LISTENING CATCH (DỄ / KHÓ)
// ============================================================================
function ListeningCatchGame({ items, allItems, settings, onActiveTeamScore, onRoundComplete }) {
  const [hardMode, setHardMode] = useState(false);
  const [deck] = useState(() => shuffleArray(items));
  const [idx, setIdx] = useState(0);
  const [pickedId, setPickedId] = useState(null);
  const [score, setScore] = useState(0);
  const current = deck[idx];

  const options = useMemo(() => {
    if (!current) return [];
    const dist = shuffleArray(allItems.filter((it) => it.id !== current.id)).slice(0, 3);
    return shuffleArray([current, ...dist]);
  }, [allItems, current]);

  useEffect(() => {
    setPickedId(null);
    if (current) speakText(current.word, settings);
  }, [current, settings]);

  if (!current) return null;

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-600">Câu {idx + 1} / {deck.length}</span>
        <div className="flex gap-2">
          <button onClick={() => setHardMode((h) => !h)} className={`rounded-xl px-3 py-1 text-xs font-bold border ${hardMode ? "bg-rose-100 border-rose-300 text-rose-800" : "bg-emerald-50 border-emerald-200 text-emerald-800"}`}>
            {hardMode ? "Chế độ: Khó (Ẩn chữ)" : "Chế độ: Dễ (Có chữ)"}
          </button>
          <span className="text-sm font-black text-sky-700">Điểm: {score}</span>
        </div>
      </div>

      <div className="mb-5 flex justify-center gap-3">
        <button onClick={() => speakText(current.word, settings)} className="rounded-2xl bg-sky-600 px-7 py-3 text-lg font-extrabold text-white shadow hover:bg-sky-700">🔊 Nghe (1.0x)</button>
        <button onClick={() => speakText(current.word, settings, 0.6)} className="rounded-2xl bg-sky-100 px-5 py-3 text-base font-bold text-sky-900">🐢 Nghe chậm</button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {options.map((opt) => {
          const isRight = opt.id === current.id;
          let st = "border-slate-200 bg-slate-50 hover:border-sky-400";
          if (pickedId) {
            if (isRight) st = "border-emerald-500 bg-emerald-100";
            else if (pickedId === opt.id) st = "border-rose-500 bg-rose-100";
          }
          return (
            <button
              key={opt.id}
              onClick={() => {
                if (pickedId) return;
                setPickedId(opt.id);
                if (isRight) {
                  playSound("correct", settings.soundEnabled);
                  setScore((s) => s + 10);
                  onActiveTeamScore(10);
                } else playSound("wrong", settings.soundEnabled);
              }}
              className={`flex min-h-[140px] flex-col items-center justify-center rounded-3xl border-2 p-4 transition ${st}`}
            >
              <span className="text-6xl">{opt.emoji}</span>
              {(!hardMode || pickedId) && <span className="mt-2 text-lg font-black text-slate-900">{opt.word}</span>}
              {pickedId && isRight && settings.showIPA && opt.ipa && <span className="text-xs font-bold text-sky-800">{opt.ipa}</span>}
            </button>
          );
        })}
      </div>

      {pickedId && (
        <button
          onClick={() => {
            if (idx + 1 >= deck.length) onRoundComplete({ score, correct: score / 10, total: deck.length });
            else setIdx((i) => i + 1);
          }}
          className="mt-5 rounded-2xl bg-indigo-600 px-8 py-3 font-extrabold text-white"
        >
          {idx + 1 >= deck.length ? "Hoàn thành!" : "Câu tiếp theo →"}
        </button>
      )}
    </div>
  );
}

// ============================================================================
// 11. GAME 7: TICK OR CROSS LIGHTNING (8 GIÂY / CÂU)
// ============================================================================
function TickOrCrossGame({ items, allItems, settings, onActiveTeamScore, onRoundComplete }) {
  const questions = useMemo(() => {
    return shuffleArray(items).map((item) => {
      const isTrue = Math.random() < 0.5;
      const shown = !isTrue && allItems.length > 1
        ? shuffleArray(allItems.filter((x) => x.id !== item.id))[0]
        : item;
      return { item, isTrue, sentence: buildGrammarFrameSentence(shown) };
    });
  }, [allItems, items]);

  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(8);
  const [ans, setAns] = useState(null);
  const [score, setScore] = useState(0);
  const q = questions[idx];

  useEffect(() => {
    setLeft(8);
    setAns(null);
  }, [idx]);

  useEffect(() => {
    if (ans || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [ans, left]);

  const choose = (val) => {
    if (ans) return;
    const ok = val === q.isTrue;
    setAns({ ok });
    speakText(q.sentence, settings);
    if (ok) {
      playSound("correct", settings.soundEnabled);
      setScore((s) => s + 10);
      onActiveTeamScore(10);
    } else playSound("wrong", settings.soundEnabled);
  };

  if (!q) return null;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg">
      <div className="mb-2 flex justify-between text-sm font-bold text-slate-600">
        <span>Câu {idx + 1} / {questions.length}</span>
        <span className={left <= 3 ? "text-rose-600 font-black animate-pulse" : "text-indigo-700 font-black"}>⏱ {left}s</span>
      </div>
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full transition-all duration-1000 ${left <= 3 ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${(left / 8) * 100}%` }} />
      </div>
      <div className="text-8xl">{q.item.emoji}</div>
      <div className="my-3 text-3xl font-black text-slate-900">"{q.sentence}"</div>
      {!ans && left > 0 ? (
        <div className="mt-5 grid grid-cols-2 gap-4">
          <button onClick={() => choose(true)} className="min-h-[72px] rounded-3xl bg-emerald-500 text-3xl font-black text-white shadow hover:bg-emerald-600">✓ Đúng</button>
          <button onClick={() => choose(false)} className="min-h-[72px] rounded-3xl bg-rose-500 text-3xl font-black text-white shadow hover:bg-rose-600">✗ Sai</button>
        </div>
      ) : (
        <div className="mt-4">
          <div className={`text-xl font-black ${ans?.ok ? "text-emerald-700" : "text-rose-700"}`}>
            {ans?.ok ? "Chính xác! 🎉" : left === 0 ? "Hết giờ rồi!" : `Chưa đúng! Đây là "${q.item.word}"`}
          </div>
          <button
            onClick={() => {
              if (idx + 1 >= questions.length) onRoundComplete({ score, correct: score / 10, total: questions.length });
              else setIdx((i) => i + 1);
            }}
            className="mt-4 rounded-2xl bg-indigo-600 px-8 py-3 font-extrabold text-white"
          >
            {idx + 1 >= questions.length ? "Hoàn thành!" : "Tiếp theo →"}
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 12. GAME 8: ARRANGE THE SENTENCE (XẾP TỪ THÀNH CÂU)
// ============================================================================
function ArrangeSentenceGame({ unit, settings, onActiveTeamScore, onRoundComplete }) {
  const sentences = useMemo(() => {
    const raw = unit.sentences && unit.sentences.length > 0 ? unit.sentences : [{ text: "This is a happy cat.", meaning: "Đây là một chú mèo vui vẻ." }];
    return shuffleArray(raw);
  }, [unit.sentences]);

  const [idx, setIdx] = useState(0);
  const [pool, setPool] = useState([]);
  const [picked, setPicked] = useState([]);
  const [status, setStatus] = useState("playing");
  const [score, setScore] = useState(0);

  const cur = sentences[idx];
  const parsed = useMemo(() => {
    const full = cleanSentence(cur?.text || "").trim();
    const punctMatch = full.match(/([.?!])$/);
    const punct = punctMatch ? punctMatch[1] : "";
    const core = punct ? full.slice(0, -1).trim() : full;
    return { full, core, punct, tokens: core.split(/\s+/).filter(Boolean) };
  }, [cur]);

  useEffect(() => {
    setPool(shuffleArray(parsed.tokens.map((w, i) => ({ id: `${i}-${w}`, word: w }))));
    setPicked([]);
    setStatus("playing");
  }, [parsed]);

  const checkSentence = () => {
    const attempt = picked.map((t) => t.word).join(" ");
    if (attempt.toLowerCase() === parsed.core.toLowerCase()) {
      playSound("correct", settings.soundEnabled);
      speakText(parsed.full, settings);
      setScore((s) => s + 15);
      onActiveTeamScore(15);
      setStatus("correct");
    } else {
      playSound("wrong", settings.soundEnabled);
      setStatus("wrong");
      setTimeout(() => setStatus("playing"), 600);
    }
  };

  if (!cur) return null;

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg">
      <div className="mb-3 flex justify-between text-sm font-bold text-slate-600">
        <span>Câu {idx + 1} / {sentences.length}</span>
        <span className="text-indigo-700 font-black">Điểm: {score}</span>
      </div>
      {settings.showL1Hint && cur.meaning && (
        <div className="mb-3 inline-block rounded-2xl bg-amber-50 border border-amber-200 px-4 py-1.5 text-lg font-bold text-amber-800">
          Nghĩa: {cur.meaning}
        </div>
      )}
      <div className="mb-3">
        <button onClick={() => speakText(parsed.full, settings)} className="rounded-xl bg-sky-100 px-4 py-1.5 text-sm font-bold text-sky-900">
          🔊 Nghe câu mẫu
        </button>
      </div>

      {/* Khung xếp từ */}
      <div className={`min-h-[78px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap items-center justify-center gap-2 ${status === "correct" ? "border-emerald-500 bg-emerald-50" : status === "wrong" ? "border-rose-500 bg-rose-50" : "border-indigo-300 bg-indigo-50/40"}`}>
        {picked.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              if (status === "correct") return;
              setPicked((p) => p.filter((x) => x.id !== t.id));
              setPool((p) => [...p, t]);
            }}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-lg font-extrabold text-white shadow"
          >
            {t.word}
          </button>
        ))}
        {parsed.punct && <span className="text-2xl font-black text-slate-500">{parsed.punct}</span>}
      </div>

      <div className="my-5 flex flex-wrap justify-center gap-2">
        {pool.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              playSound("click", settings.soundEnabled);
              setPool((p) => p.filter((x) => x.id !== t.id));
              setPicked((p) => [...p, t]);
            }}
            className="rounded-xl border-b-4 border-slate-300 bg-slate-100 px-4 py-2 text-lg font-extrabold text-slate-800 hover:bg-indigo-100"
          >
            {t.word}
          </button>
        ))}
      </div>

      {status === "correct" ? (
        <div>
          <div className="text-xl font-black text-emerald-700 mb-3">Tuyệt vời: {parsed.full} 🎉</div>
          <button
            onClick={() => {
              if (idx + 1 >= sentences.length) onRoundComplete({ score, correct: sentences.length, total: sentences.length });
              else setIdx((i) => i + 1);
            }}
            className="rounded-2xl bg-emerald-600 px-8 py-3 font-extrabold text-white"
          >
            {idx + 1 >= sentences.length ? "Hoàn thành!" : "Câu tiếp theo →"}
          </button>
        </div>
      ) : (
        <button
          disabled={picked.length < parsed.tokens.length}
          onClick={checkSentence}
          className="rounded-2xl bg-indigo-600 px-8 py-3 text-lg font-extrabold text-white shadow hover:bg-indigo-700 disabled:opacity-40"
        >
          Kiểm tra câu
        </button>
      )}
    </div>
  );
}

// ============================================================================
// 13. GAME 9: CLOZE DETECTIVE (ĐIỀN CHỖ TRỐNG NGỮ PHÁP)
// ============================================================================
function ClozeDetectiveGame({ unit, settings, onActiveTeamScore, onRoundComplete }) {
  const questions = useMemo(() => {
    const valid = (unit.sentences || []).map((s) => ({ ...s, parts: extractBlankParts(s.text) })).filter((x) => x.parts);
    const grammarDistractors = ["is", "are", "am", "in", "on", "under", "has", "have", "can", "a", "an", "my", "do", "don't"];
    return shuffleArray(valid).map((q) => {
      const ans = q.parts.answer;
      const poolWords = unit.items.map((it) => it.word).concat(grammarDistractors);
      const dist = shuffleArray(Array.from(new Set(poolWords.filter((w) => w.toLowerCase() !== ans.toLowerCase())))).slice(0, 3);
      return { ...q, options: shuffleArray([ans, ...dist]) };
    });
  }, [unit]);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const cur = questions[idx];

  if (!cur) return <div className="p-8 text-center font-bold text-slate-500">Unit này chưa có câu cấu trúc [từ] để điền khuyết.</div>;

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg">
      <div className="mb-3 flex justify-between text-sm font-bold text-slate-600">
        <span>Câu {idx + 1} / {questions.length}</span>
        <span className="text-indigo-700 font-black">Điểm: {score}</span>
      </div>
      <div className="my-4 rounded-2xl bg-indigo-50 p-5 text-2xl sm:text-3xl font-black text-slate-900 border border-indigo-200">
        {picked ? cur.parts.full : cur.parts.prompt}
      </div>
      {settings.showL1Hint && cur.meaning && <div className="mb-4 text-base font-bold text-amber-800">{cur.meaning}</div>}
      <div className="grid grid-cols-2 gap-3">
        {cur.options.map((opt) => {
          const isRight = opt.toLowerCase() === cur.parts.answer.toLowerCase();
          let st = "border-slate-200 bg-slate-50 hover:border-indigo-400";
          if (picked) {
            if (isRight) st = "border-emerald-500 bg-emerald-100";
            else if (picked === opt) st = "border-rose-500 bg-rose-100";
          }
          return (
            <button
              key={opt}
              onClick={() => {
                if (picked) return;
                setPicked(opt);
                speakText(cur.parts.full, settings);
                if (isRight) {
                  playSound("correct", settings.soundEnabled);
                  setScore((s) => s + 10);
                  onActiveTeamScore(10);
                } else playSound("wrong", settings.soundEnabled);
              }}
              className={`min-h-[58px] rounded-2xl border-2 text-xl font-black transition ${st}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {picked && (
        <button
          onClick={() => {
            setPicked(null);
            if (idx + 1 >= questions.length) onRoundComplete({ score, correct: score / 10, total: questions.length });
            else setIdx((i) => i + 1);
          }}
          className="mt-5 rounded-2xl bg-indigo-600 px-8 py-3 font-extrabold text-white"
        >
          {idx + 1 >= questions.length ? "Hoàn thành!" : "Câu tiếp theo →"}
        </button>
      )}
    </div>
  );
}

// ============================================================================
// 14. GAME 10: GRAMMAR SPOTTER (BẮT LỖI CÂU SIÊU TỐC)
// ============================================================================
function GrammarSpotterGame({ settings, onActiveTeamScore, onRoundComplete }) {
  const [deck] = useState(() => shuffleArray(GRAMMAR_DUEL_BANK).slice(0, 10));
  const [idx, setIdx] = useState(0);
  const [ans, setAns] = useState(null);
  const [score, setScore] = useState(0);
  const cur = deck[idx];

  const handlePick = (saidCorrect) => {
    if (ans) return;
    const ok = saidCorrect === cur.isCorrect;
    setAns({ ok });
    speakText(cur.fix, settings);
    if (ok) {
      playSound("correct", settings.soundEnabled);
      setScore((s) => s + 15);
      onActiveTeamScore(15);
    } else playSound("wrong", settings.soundEnabled);
  };

  if (!cur) return null;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg">
      <div className="mb-3 flex justify-between text-sm font-bold text-slate-600">
        <span>Câu {idx + 1} / {deck.length}</span>
        <span className="text-rose-700 font-black">Điểm: {score}</span>
      </div>
      <div className="text-sm font-bold uppercase text-indigo-600 mb-2">Câu sau ĐÚNG hay CÓ LỖI?</div>
      <div className="my-4 rounded-2xl bg-slate-50 border border-slate-200 p-6 text-2xl sm:text-3xl font-black text-slate-900">
        "{cur.text}"
      </div>
      {!ans ? (
        <div className="grid grid-cols-2 gap-4 mt-5">
          <button onClick={() => handlePick(true)} className="min-h-[68px] rounded-2xl bg-emerald-500 text-xl font-black text-white shadow hover:bg-emerald-600">✓ Câu đúng</button>
          <button onClick={() => handlePick(false)} className="min-h-[68px] rounded-2xl bg-rose-500 text-xl font-black text-white shadow hover:bg-rose-600">⚠️ Có lỗi sai</button>
        </div>
      ) : (
        <div className={`mt-4 rounded-2xl p-4 border text-left ${ans.ok ? "bg-emerald-50 border-emerald-300" : "bg-rose-50 border-rose-300"}`}>
          <div className="text-lg font-black text-slate-900">{ans.ok ? "Chính xác! 🎉" : "Chưa chính xác!"}</div>
          <div className="mt-1 text-base font-bold text-indigo-800">Câu chuẩn: {cur.fix}</div>
          <div className="mt-1 text-sm text-slate-700">{cur.explain}</div>
          <button
            onClick={() => {
              setAns(null);
              if (idx + 1 >= deck.length) onRoundComplete({ score, correct: Math.round(score / 15), total: deck.length });
              else setIdx((i) => i + 1);
            }}
            className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 font-extrabold text-white"
          >
            {idx + 1 >= deck.length ? "Hoàn thành!" : "Câu tiếp theo →"}
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 15. GAME 11: SPEAKING LUCKY WHEEL
// ============================================================================
const WHEEL_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EC4899", "#0EA5E9", "#8B5CF6", "#F97316", "#14B8A6"];

function SpeakingWheelGame({ items, teams, settings, onActiveTeamScore }) {
  const [mode, setMode] = useState("vocab"); // "vocab" | "teams"
  const wheelList = useMemo(
    () => (mode === "teams" ? teams.map((t) => ({ id: t.id, word: t.name, emoji: "👥", ipa: "", meaning: "Lượt phát biểu!" })) : items.slice(0, 10)),
    [items, mode, teams]
  );
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);

  const spin = () => {
    if (spinning || wheelList.length === 0) return;
    setSpinning(true);
    setWinner(null);
    playSound("tick", settings.soundEnabled);
    const n = wheelList.length;
    const slice = 360 / n;
    const target = Math.floor(Math.random() * n);
    const nextRot = rotation + 360 * 5 + (360 - ((rotation + target * slice + slice / 2) % 360));
    setRotation(nextRot);
    setTimeout(() => {
      setSpinning(false);
      setWinner(wheelList[target]);
      playSound("powerup", settings.soundEnabled);
      if (mode === "vocab") speakText(wheelList[target].word, settings);
    }, 3000);
  };

  const n = wheelList.length;
  const slice = n > 0 ? 360 / n : 360;

  return (
    <div className="mx-auto max-w-5xl grid grid-cols-1 gap-6 lg:grid-cols-2 items-center">
      <div className="flex flex-col items-center">
        <div className="mb-3 flex gap-2">
          <button onClick={() => { setMode("vocab"); setWinner(null); }} className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${mode === "vocab" ? "bg-indigo-600 text-white" : "bg-white border"}`}>Quay Từ & Speaking</button>
          <button onClick={() => { setMode("teams"); setWinner(null); }} className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${mode === "teams" ? "bg-indigo-600 text-white" : "bg-white border"}`}>Quay chọn Đội</button>
        </div>
        <div className="relative h-[300px] w-[300px]">
          <div className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 text-3xl">🔻</div>
          <svg viewBox="0 0 300 300" className="h-full w-full drop-shadow-lg" style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? "transform 3s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none" }}>
            {wheelList.map((it, i) => {
              const a1 = (i * slice - 90) * (Math.PI / 180);
              const a2 = ((i + 1) * slice - 90) * (Math.PI / 180);
              const mid = ((i + 0.5) * slice - 90) * (Math.PI / 180);
              return (
                <g key={it.id}>
                  <path d={`M 150 150 L ${150 + 135 * Math.cos(a1)} ${150 + 135 * Math.sin(a1)} A 135 135 0 ${slice > 180 ? 1 : 0} 1 ${150 + 135 * Math.cos(a2)} ${150 + 135 * Math.sin(a2)} Z`} fill={WHEEL_COLORS[i % WHEEL_COLORS.length]} stroke="#fff" strokeWidth="2" />
                  <text x={150 + 90 * Math.cos(mid)} y={150 + 90 * Math.sin(mid)} textAnchor="middle" dominantBaseline="central" fontSize="22">{it.emoji}</text>
                </g>
              );
            })}
            <circle cx="150" cy="150" r="18" fill="#1E293B" stroke="#fff" strokeWidth="3" />
          </svg>
        </div>
        <button disabled={spinning} onClick={spin} className="mt-4 rounded-2xl bg-rose-500 px-10 py-3.5 text-xl font-black text-white shadow-lg hover:bg-rose-600">
          {spinning ? "Đang quay..." : "QUAY NGAY!"}
        </button>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg">
        {!winner ? (
          <div className="py-10 text-slate-500 font-bold">Bấm QUAY NGAY để chọn ngẫu nhiên!</div>
        ) : (
          <>
            <div className="text-7xl">{winner.emoji}</div>
            <h3 className="mt-2 text-4xl font-black text-slate-900">{winner.word}</h3>
            {settings.showIPA && winner.ipa && <div className="mt-1 text-lg font-bold text-sky-700">{winner.ipa}</div>}
            {settings.showL1Hint && winner.meaning && <div className="mt-1 text-base font-bold text-amber-700">{winner.meaning}</div>}
            {mode === "vocab" && (
              <div className="mt-4 space-y-2 text-left text-sm font-bold text-slate-700">
                <div className="rounded-xl bg-indigo-50 p-3">1. What is this? What colour is it?</div>
                <div className="rounded-xl bg-emerald-50 p-3">2. Can you spell "{winner.word}"?</div>
                <div className="rounded-xl bg-amber-50 p-3">3. Do you like it? Make a sentence!</div>
              </div>
            )}
            <button onClick={() => { onActiveTeamScore(5); playSound("correct", settings.soundEnabled); }} className="mt-4 w-full rounded-2xl bg-emerald-600 py-3 font-extrabold text-white">
              +5 điểm cho đội đang chọn
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 16. GAME 12: SILLY SENTENCE SLOT (MÁY QUAY 3 CỘT TẠO CÂU VUI)
// ============================================================================
const SLOT_STARTERS = ["The happy", "A purple", "My silly", "The hungry", "A sleepy", "That funny"];
const SLOT_ENDINGS = ["under the desk!", "in the garden!", "at the zoo!", "on the sofa!", "in the bathroom!", "next to the teacher!"];

function SillySentenceSlotGame({ items, settings, onActiveTeamScore }) {
  const [c1, setC1] = useState(SLOT_STARTERS[0]);
  const [c2, setC2] = useState(items[0]);
  const [c3, setC3] = useState(SLOT_ENDINGS[0]);
  const [spinning, setSpinning] = useState(false);

  const spinSlots = () => {
    if (spinning || items.length === 0) return;
    setSpinning(true);
    playSound("tick", settings.soundEnabled);
    let ticks = 0;
    const iv = setInterval(() => {
      setC1(SLOT_STARTERS[Math.floor(Math.random() * SLOT_STARTERS.length)]);
      setC2(items[Math.floor(Math.random() * items.length)]);
      setC3(SLOT_ENDINGS[Math.floor(Math.random() * SLOT_ENDINGS.length)]);
      ticks++;
      if (ticks >= 12) {
        clearInterval(iv);
        setSpinning(false);
        playSound("powerup", settings.soundEnabled);
      }
    }, 100);
  };

  const fullSentence = `${c1} ${c2?.word || ""} is ${c3}`;

  return (
    <div className="mx-auto max-w-4xl rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 text-center shadow-lg">
      <h3 className="mb-4 text-2xl font-black text-slate-900">🎰 Máy quay ghép câu vui!</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-bold uppercase text-indigo-500 mb-2">Cột 1: Tính từ</div>
          <div className="text-xl font-black text-slate-900">{c1}</div>
        </div>
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 shadow-sm">
          <div className="text-xs font-bold uppercase text-emerald-600 mb-2">Cột 2: Từ vựng Unit</div>
          <div className="text-4xl mb-1">{c2?.emoji}</div>
          <div className="text-2xl font-black text-slate-900">{c2?.word}</div>
          {settings.showIPA && c2?.ipa && <div className="text-xs font-bold text-sky-700">{c2.ipa}</div>}
        </div>
        <div className="rounded-2xl border-2 border-rose-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-bold uppercase text-rose-500 mb-2">Cột 3: Địa điểm</div>
          <div className="text-xl font-black text-slate-900">is {c3}</div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-900 px-5 py-4 text-xl sm:text-2xl font-black text-amber-300">
        "{fullSentence}"
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button disabled={spinning} onClick={spinSlots} className="rounded-2xl bg-rose-500 px-8 py-3 text-lg font-black text-white shadow hover:bg-rose-600">
          {spinning ? "Đang quay..." : "🎰 QUAY CÂU MỚI"}
        </button>
        <button onClick={() => speakText(fullSentence, settings)} className="rounded-2xl bg-indigo-600 px-6 py-3 font-extrabold text-white hover:bg-indigo-700">
          🔊 Đọc to câu này
        </button>
        <button onClick={() => { onActiveTeamScore(5); playSound("correct", settings.soundEnabled); }} className="rounded-2xl bg-emerald-600 px-6 py-3 font-extrabold text-white hover:bg-emerald-700">
          +5đ Diễn kịch hay!
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 17. GAME REGISTRY (12 TRÒ CHƠI — KIẾN TRÚC PLUGIN)
// ============================================================================
const GAME_CATEGORIES = [
  { id: "all", label: "Tất cả (12)" },
  { id: "hot", label: "🔥 Hot lớp đông" },
  { id: "vocab", label: "📚 Từ vựng & IPA" },
  { id: "grammar", label: "🧩 Cấu trúc câu" },
  { id: "listen", label: "🎧 Nghe & Phản xạ" },
  { id: "speak", label: "🎤 Nói" },
];

const GAME_REGISTRY = [
  { id: "flashcards", title: "Flashcards Pro", subtitle: "Lật thẻ 3D, IPA BrE & audio 0.6x", icon: "🗂️", badge: "IPA", cats: ["vocab"], minItems: 1, component: FlashcardsProGame },
  { id: "mystery-grid", title: "Mystery Grid", subtitle: "Ô chữ bí ẩn + Power-up (kiểu Baamboozle)", icon: "🎁", badge: "HOT", cats: ["hot", "vocab"], minItems: 1, component: MysteryGridGame },
  { id: "balloon-pop", title: "Balloon Pop", subtitle: "Đập bóng từ vựng & Combo x3", icon: "🎈", badge: "HOT", cats: ["hot", "vocab"], minItems: 4, component: BalloonPopGame },
  { id: "word-scramble", title: "Word Scramble", subtitle: "Sắp xếp chữ cái chuẩn chính tả", icon: "🔤", badge: "TỪ VỰNG", cats: ["vocab"], minItems: 1, component: WordScrambleGame },
  { id: "matching-pairs", title: "Matching Pairs", subtitle: "Lật cặp Emoji↔Từ/IPA hoặc Nghĩa", icon: "🧩", badge: "TRÍ NHỚ", cats: ["vocab"], minItems: 2, component: MatchingPairsGame },
  { id: "listening-catch", title: "Listening Catch", subtitle: "Nghe BrE chọn hình (Dễ / Khó)", icon: "🎧", badge: "NGHE", cats: ["listen"], minItems: 4, component: ListeningCatchGame },
  { id: "tick-cross", title: "Tick or Cross", subtitle: "Phản xạ ✓ / ✗ trong 8 giây", icon: "✅", badge: "SIÊU TỐC", cats: ["hot", "listen"], minItems: 2, component: TickOrCrossGame },
  { id: "arrange-sentence", title: "Arrange Sentence", subtitle: "Xếp từ thành câu cấu trúc Starters", icon: "📝", badge: "NGỮ PHÁP", cats: ["grammar"], minItems: 1, component: ArrangeSentenceGame },
  { id: "cloze-detective", title: "Cloze Detective", subtitle: "Thám tử điền chỗ trống ngữ pháp", icon: "🕵️", badge: "NGỮ PHÁP", cats: ["grammar"], minItems: 1, component: ClozeDetectiveGame },
  { id: "grammar-spotter", title: "Grammar Spotter", subtitle: "Bắt lỗi câu kinh điển Starters", icon: "⚡", badge: "MỚI", cats: ["grammar", "hot"], minItems: 1, component: GrammarSpotterGame },
  { id: "speaking-wheel", title: "Speaking Wheel", subtitle: "Vòng quay từ, IPA & chọn đội", icon: "🎡", badge: "LỚP ĐÔNG", cats: ["hot", "speak"], minItems: 1, component: SpeakingWheelGame },
  { id: "silly-slot", title: "Silly Sentence Slot", subtitle: "Máy quay 3 cột tạo câu vui", icon: "🎰", badge: "MỚI", cats: ["hot", "speak", "grammar"], minItems: 1, component: SillySentenceSlotGame },
];

// ============================================================================
// 18. ỨNG DỤNG CHÍNH: STARTERS GAME HUB v3.0 PRO
// ============================================================================
export default function App() {
  const [view, setView] = useState("hub"); // "hub" | "playing" | "studio"
  const [category, setCategory] = useState("all");
  const [activeGameId, setActiveGameId] = useState(null);
  const [summary, setSummary] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showWordDrawer, setShowWordDrawer] = useState(false);
  const [wordSearch, setWordSearch] = useState("");
  const [scoreboardCollapsed, setScoreboardCollapsed] = useState(false);
  const [toast, setToast] = useState("");

  // Settings
  const [settings, setSettings] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || "null");
      return s || { showL1Hint: true, showIPA: true, soundEnabled: true, voiceAccent: "en-GB", countLimit: 10, timerSec: 60 };
    } catch {
      return { showL1Hint: true, showIPA: true, soundEnabled: true, voiceAccent: "en-GB", countLimit: 10, timerSec: 60 };
    }
  });

  // Units, Overrides, Mastery, Scoreboard
  const [customUnits, setCustomUnits] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_UNITS) || "[]"); } catch { return []; }
  });
  const [unitOverrides, setUnitOverrides] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.UNIT_OVERRIDES) || "{}"); } catch { return {}; }
  });
  const [mastery, setMastery] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.MASTERY) || "{}"); } catch { return {}; }
  });
  const [teams, setTeams] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.SCOREBOARD) || "null") || DEFAULT_TEAMS; } catch { return DEFAULT_TEAMS; }
  });
  const [activeTeamId, setActiveTeamId] = useState("t1");
  const [editingTeamId, setEditingTeamId] = useState(null);

  // Timer & Fullscreen
  const [timeLeft, setTimeLeft] = useState(settings.timerSec);
  const [timerRunning, setTimerRunning] = useState(false);
  const rootRef = useRef(null);

  // Teacher Studio state (2 tabs)
  const [studioTab, setStudioTab] = useState("edit"); // "edit" | "create"
  const [studioTitle, setStudioTitle] = useState("");
  const [studioEmoji, setStudioEmoji] = useState("📘");
  const [studioVocabRaw, setStudioVocabRaw] = useState("");
  const [studioSentRaw, setStudioSentRaw] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const fileRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // Ghép Unit gốc + Override + Custom Units
  const allUnits = useMemo(() => {
    const mergedBuiltIn = BUILT_IN_UNITS.map((u) => {
      const ov = unitOverrides[u.id];
      return ov ? { ...u, items: ov.items || u.items, sentences: ov.sentences || u.sentences } : u;
    });
    return [...mergedBuiltIn, ...customUnits];
  }, [customUnits, unitOverrides]);

  const [selectedUnitId, setSelectedUnitId] = useState(BUILT_IN_UNITS[0].id);
  const currentUnit = useMemo(() => allUnits.find((u) => u.id === selectedUnitId) || allUnits[0], [allUnits, selectedUnitId]);

  // Đồng bộ options số lượng từ theo số từ thực tế của Unit
  const countOptions = useMemo(() => {
    const len = currentUnit.items.length;
    const opts = [];
    if (len > 5) opts.push({ value: 5, label: "5 từ" });
    if (len > 10) opts.push({ value: 10, label: "10 từ" });
    if (len > 20) opts.push({ value: 20, label: "20 từ" });
    opts.push({ value: len, label: `Tất cả (${len} từ)` });
    return opts;
  }, [currentUnit.items.length]);

  useEffect(() => {
    const maxLen = currentUnit.items.length;
    if (settings.countLimit > maxLen) {
      setSettings((s) => ({ ...s, countLimit: maxLen }));
    }
  }, [currentUnit.items.length, settings.countLimit]);

  const roundItems = useMemo(() => {
    const limit = Math.min(settings.countLimit || currentUnit.items.length, currentUnit.items.length);
    return limit >= currentUnit.items.length ? currentUnit.items : shuffleArray(currentUnit.items).slice(0, limit);
  }, [currentUnit.items, settings.countLimit]);

  // Persist localStorage
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)); } catch {} }, [settings]);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.MASTERY, JSON.stringify(mastery)); } catch {} }, [mastery]);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.CUSTOM_UNITS, JSON.stringify(customUnits)); } catch {} }, [customUnits]);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.UNIT_OVERRIDES, JSON.stringify(unitOverrides)); } catch {} }, [unitOverrides]);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.SCOREBOARD, JSON.stringify(teams)); } catch {} }, [teams]);

  // Đọc URL hash #data=
  useEffect(() => {
    const shared = decodeUnitFromHash(window.location.hash);
    if (shared) {
      setCustomUnits((prev) => [shared, ...prev.filter((u) => u.title !== shared.title)]);
      setSelectedUnitId(shared.id);
      showToast(`Đã nạp bài chia sẻ: "${shared.title}"`);
    }
  }, []);

  // Timer
  useEffect(() => {
    if (!timerRunning) return;
    if (timeLeft <= 0) {
      setTimerRunning(false);
      playSound("timeout", settings.soundEnabled);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, timerRunning, settings.soundEnabled]);

  const loadStudioFromUnit = (u, tab) => {
    setStudioTab(tab);
    setStudioTitle(tab === "create" ? `${u.title} (Bản sao)` : u.title);
    setStudioEmoji(u.emoji || "📘");
    setStudioVocabRaw(u.items.map((it) => `${it.word} | ${it.meaning} | ${it.sentence} | ${it.emoji} | ${it.ipa || ""}`).join("\n"));
    setStudioSentRaw((u.sentences || []).map((s) => `${s.text} | ${s.meaning || ""}`).join("\n"));
    setShareUrl("");
  };

  const handleTeamScore = useCallback((teamId, delta) => {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t)));
  }, []);

  const handleActiveTeamScore = useCallback((delta) => {
    handleTeamScore(activeTeamId, delta);
  }, [activeTeamId, handleTeamScore]);

  const handleSwapScores = useCallback((idA, idB) => {
    setTeams((prev) => {
      const a = prev.find((t) => t.id === idA);
      const b = prev.find((t) => t.id === idB);
      if (!a || !b) return prev;
      return prev.map((t) => (t.id === idA ? { ...t, score: b.score } : t.id === idB ? { ...t, score: a.score } : t));
    });
  }, []);

  const handleNextTeam = useCallback(() => {
    setActiveTeamId((cur) => {
      const i = teams.findIndex((t) => t.id === cur);
      return teams[(i + 1) % teams.length].id;
    });
  }, [teams]);

  const markWord = useCallback((unitId, wordId, ok) => {
    setMastery((prev) => {
      const u = { ...(prev[unitId] || {}) };
      if (ok) u[wordId] = true;
      else delete u[wordId];
      return { ...prev, [unitId]: u };
    });
  }, []);

  const handleRoundComplete = useCallback((res) => {
    setSummary(res);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2600);
  }, []);

  const parsedStudioVocab = useMemo(() => parseVocabText(studioVocabRaw), [studioVocabRaw]);
  const parsedStudioSent = useMemo(() => parseSentenceText(studioSentRaw), [studioSentRaw]);
  const visibleGames = useMemo(
    () => (category === "all" ? GAME_REGISTRY : GAME_REGISTRY.filter((g) => g.cats.includes(category))),
    [category]
  );
  const activeGame = GAME_REGISTRY.find((g) => g.id === activeGameId);
  const ActiveComp = activeGame?.component;

  return (
    <div ref={rootRef} className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 font-sans">
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        @keyframes floatBalloon {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-14px); }
        }
        .float-balloon { animation: floatBalloon 2.8s ease-in-out infinite; }
        @keyframes confettiFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        .confetti-fall { animation: confettiFall 2.2s linear forwards; }
      `}</style>

      <ConfettiBurst active={showConfetti} />

      {toast && (
        <div className="fixed top-20 right-4 z-50 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* ==================== TEACHER BAR CỐ ĐỊNH TRÊN CÙNG ==================== */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur px-3 py-2 shadow-sm sm:px-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => { setView("hub"); setActiveGameId(null); setSummary(null); }}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-black text-white shadow hover:bg-indigo-700"
            >
              🎓 Starters v3.0
            </button>

            <select
              value={selectedUnitId}
              onChange={(e) => {
                setSelectedUnitId(e.target.value);
                if (view === "studio" && studioTab === "edit") {
                  const found = allUnits.find((u) => u.id === e.target.value);
                  if (found) loadStudioFromUnit(found, "edit");
                }
                if (view === "playing") { setView("hub"); setActiveGameId(null); }
              }}
              className="max-w-[190px] sm:max-w-[235px] rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs sm:text-sm font-bold outline-none"
            >
              {allUnits.map((u) => (
                <option key={u.id} value={u.id}>{u.emoji} {u.title} ({u.items.length})</option>
              ))}
            </select>

            <select
              value={Math.min(settings.countLimit, currentUnit.items.length)}
              onChange={(e) => setSettings({ ...settings, countLimit: Number(e.target.value) })}
              className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs sm:text-sm font-bold outline-none"
            >
              {countOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSettings({ ...settings, showL1Hint: !settings.showL1Hint })}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-extrabold ${settings.showL1Hint ? "border-amber-300 bg-amber-50 text-amber-800" : "border-slate-200 bg-slate-50 text-slate-400"}`}
            >
              VN {settings.showL1Hint ? "BẬT" : "TẮT"}
            </button>
            <button
              onClick={() => setSettings({ ...settings, showIPA: !settings.showIPA })}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-extrabold ${settings.showIPA ? "border-sky-300 bg-sky-50 text-sky-800" : "border-slate-200 bg-slate-50 text-slate-400"}`}
            >
              IPA {settings.showIPA ? "BẬT" : "TẮT"}
            </button>
            <button
              onClick={() => setSettings({ ...settings, voiceAccent: settings.voiceAccent === "en-GB" ? "en-US" : "en-GB" })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold"
            >
              {settings.voiceAccent}
            </button>

            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-black">
              <button onClick={() => { const n = settings.timerSec === 30 ? 60 : settings.timerSec === 60 ? 90 : 30; setSettings({ ...settings, timerSec: n }); setTimeLeft(n); setTimerRunning(false); }} className="text-indigo-700">
                ⏱ {timeLeft}s
              </button>
              <button onClick={() => setTimerRunning((r) => !r)} className="px-1">{timerRunning ? "⏸" : "▶"}</button>
              <button onClick={() => { setTimerRunning(false); setTimeLeft(settings.timerSec); }}>↺</button>
            </div>

            <button onClick={() => setSettings({ ...settings, soundEnabled: !settings.soundEnabled })} className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-bold">
              {settings.soundEnabled ? "🔊" : "🔇"}
            </button>

            <button
              onClick={() => setShowWordDrawer(true)}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
            >
              📚 Từ vựng
            </button>

            <button
              onClick={() => {
                if (view === "studio") setView("hub");
                else { loadStudioFromUnit(currentUnit, "edit"); setView("studio"); }
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold text-white ${view === "studio" ? "bg-amber-500" : "bg-slate-800 hover:bg-slate-900"}`}
            >
              ✏️ Studio
            </button>
          </div>
        </div>
      </header>

      {/* ==================== VÙNG NỘI DUNG CHÍNH (ẨN SCOREBOARD KHI Ở STUDIO) ==================== */}
      <div className={`flex-1 ${view !== "studio" && !scoreboardCollapsed ? "pb-28" : "pb-10"}`}>
        {view === "playing" && activeGame && ActiveComp ? (
          <main className="mx-auto max-w-6xl px-4 py-5">
            <div className="mb-4 flex items-center justify-between">
              <button
                onClick={() => { setView("hub"); setActiveGameId(null); setSummary(null); }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-100"
              >
                ← Về sảnh
              </button>
              <div className="text-right">
                <div className="text-lg font-black text-slate-900">{activeGame.icon} {activeGame.title}</div>
                <div className="text-xs font-bold text-slate-500">{currentUnit.title} • {roundItems.length} từ</div>
              </div>
            </div>

            {summary ? (
              <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl">
                <div className="text-6xl mb-2">🏆</div>
                <h2 className="text-3xl font-black text-slate-900">Hoàn thành lượt chơi!</h2>
                <div className="my-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-indigo-50 p-4"><div className="text-3xl font-black text-indigo-700">{summary.score}</div><div className="text-xs font-bold">Điểm</div></div>
                  <div className="rounded-2xl bg-emerald-50 p-4"><div className="text-3xl font-black text-emerald-700">{summary.correct}/{summary.total}</div><div className="text-xs font-bold">Hoàn thành</div></div>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => setSummary(null)} className="rounded-2xl bg-indigo-600 py-3 font-extrabold text-white">Chơi lại</button>
                  <button onClick={() => { setView("hub"); setActiveGameId(null); setSummary(null); }} className="rounded-2xl bg-slate-100 py-3 font-bold text-slate-800">Về sảnh chọn game</button>
                </div>
              </div>
            ) : (
              <ActiveComp
                key={`${activeGame.id}-${currentUnit.id}`}
                items={roundItems}
                allItems={currentUnit.items}
                unit={currentUnit}
                settings={settings}
                teams={teams}
                activeTeamId={activeTeamId}
                masteryMap={mastery[currentUnit.id] || {}}
                onMarkWord={markWord}
                onActiveTeamScore={handleActiveTeamScore}
                onTeamScoreChange={handleTeamScore}
                onSwapTeamScores={handleSwapScores}
                onNextTeam={handleNextTeam}
                onRoundComplete={handleRoundComplete}
              />
            )}
          </main>
        ) : view === "studio" ? (
          /* ===================== TEACHER STUDIO (ĐÃ TẮT SCOREBOARD & SPELLCHECK) ===================== */
          <main className="mx-auto max-w-5xl px-4 py-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-2xl font-black text-slate-900">Teacher Studio</h2>
                <button onClick={() => setView("hub")} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200">← Quay lại Sảnh</button>
              </div>

              <div className="mb-5 flex gap-2 border-b border-slate-200 pb-3">
                <button
                  onClick={() => loadStudioFromUnit(currentUnit, "edit")}
                  className={`rounded-xl px-4 py-2 text-sm font-extrabold ${studioTab === "edit" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}
                >
                  ✏️ Sửa / Thêm từ Unit hiện tại
                </button>
                <button
                  onClick={() => loadStudioFromUnit(currentUnit, "create")}
                  className={`rounded-xl px-4 py-2 text-sm font-extrabold ${studioTab === "create" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}
                >
                  ➕ Tạo Unit mới
                </button>
              </div>

              <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-5">
                <input
                  spellCheck={false}
                  value={studioEmoji}
                  onChange={(e) => setStudioEmoji(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-center text-2xl sm:col-span-1"
                />
                <input
                  spellCheck={false}
                  value={studioTitle}
                  onChange={(e) => setStudioTitle(e.target.value)}
                  disabled={studioTab === "edit" && !currentUnit.isCustom}
                  placeholder="Tên Unit..."
                  className="rounded-xl border border-slate-300 px-4 py-2 text-base font-bold sm:col-span-4 disabled:bg-slate-100"
                />
              </div>

              <label className="mb-1 block text-xs font-extrabold text-slate-600">
                Danh sách từ vựng: <code>word | nghĩa tiếng Việt | câu ví dụ | emoji | /ipa/</code> (hỗ trợ Tab, | hoặc -)
              </label>
              <textarea
                rows={7}
                spellCheck={false}
                value={studioVocabRaw}
                onChange={(e) => setStudioVocabRaw(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 p-3 font-mono text-sm outline-none focus:border-indigo-500"
              />

              <label className="mt-4 mb-1 block text-xs font-extrabold text-slate-600">
                Câu cấu trúc ngữ pháp của Unit (bọc <code>[từ]</code> để tạo điền chỗ trống): <code>sentence | nghĩa tiếng Việt</code>
              </label>
              <textarea
                rows={4}
                spellCheck={false}
                value={studioSentRaw}
                onChange={(e) => setStudioSentRaw(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 p-3 font-mono text-sm outline-none focus:border-indigo-500"
              />

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    if (parsedStudioVocab.items.length < 1) { showToast("Cần ít nhất 1 từ hợp lệ!"); return; }
                    if (studioTab === "edit") {
                      if (currentUnit.isCustom) {
                        setCustomUnits((prev) => prev.map((u) => (u.id === currentUnit.id ? { ...u, title: studioTitle.trim() || u.title, emoji: studioEmoji, items: parsedStudioVocab.items, sentences: parsedStudioSent } : u)));
                      } else {
                        setUnitOverrides((prev) => ({ ...prev, [currentUnit.id]: { items: parsedStudioVocab.items, sentences: parsedStudioSent } }));
                      }
                      showToast(`Đã cập nhật "${currentUnit.title}"!`);
                    } else {
                      const newU = {
                        id: `custom-${Date.now()}`,
                        title: studioTitle.trim() || "Unit tự tạo",
                        emoji: studioEmoji || "📘",
                        color: "from-indigo-500 to-sky-600",
                        isCustom: true,
                        items: parsedStudioVocab.items,
                        sentences: parsedStudioSent,
                      };
                      setCustomUnits((prev) => [newU, ...prev]);
                      setSelectedUnitId(newU.id);
                      showToast(`Đã tạo Unit mới "${newU.title}"!`);
                    }
                    setView("hub");
                  }}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow hover:bg-indigo-700"
                >
                  ✓ Lưu & Chơi ngay
                </button>

                {studioTab === "edit" && !currentUnit.isCustom && unitOverrides[currentUnit.id] && (
                  <button
                    onClick={() => {
                      setUnitOverrides((prev) => { const c = { ...prev }; delete c[currentUnit.id]; return c; });
                      const orig = BUILT_IN_UNITS.find((u) => u.id === currentUnit.id);
                      if (orig) loadStudioFromUnit(orig, "edit");
                      showToast("Đã khôi phục bộ từ mặc định!");
                    }}
                    className="rounded-xl bg-rose-100 px-4 py-2.5 text-sm font-bold text-rose-800 hover:bg-rose-200"
                  >
                    ↺ Khôi phục gốc
                  </button>
                )}

                <button
                  onClick={async () => {
                    const url = `${window.location.href.split("#")[0]}#data=${encodeUnitToHash({ title: studioTitle || currentUnit.title, emoji: studioEmoji, items: parsedStudioVocab.items, sentences: parsedStudioSent })}`;
                    setShareUrl(url);
                    try { await navigator.clipboard.writeText(url); showToast("Đã sao chép link chia sẻ #data=!"); } catch { showToast("Đã tạo link chia sẻ bên dưới!"); }
                  }}
                  className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-600"
                >
                  🔗 Tạo link (#data=)
                </button>

                <button
                  onClick={() => {
                    const blob = new Blob([JSON.stringify({ customUnits, unitOverrides }, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "starters-v3-backup.json";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"
                >
                  ↓ Xuất JSON
                </button>

                <button onClick={() => fileRef.current?.click()} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700">
                  ↑ Nhập JSON
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      try {
                        const data = JSON.parse(String(reader.result));
                        if (Array.isArray(data.customUnits)) setCustomUnits(data.customUnits);
                        if (data.unitOverrides) setUnitOverrides(data.unitOverrides);
                        showToast("Đã nhập dữ liệu JSON!");
                      } catch { showToast("File JSON không hợp lệ."); }
                    };
                    reader.readAsText(file);
                    e.target.value = "";
                  }}
                />
              </div>

              {shareUrl && (
                <input readOnly spellCheck={false} value={shareUrl} onFocus={(e) => e.target.select()} className="mt-3 w-full rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs" />
              )}

              <div className="mt-4 text-sm font-bold text-slate-600">
                Live Preview: <span className="text-emerald-700">{parsedStudioVocab.items.length} từ hợp lệ</span> • <span className="text-indigo-700">{parsedStudioSent.length} câu cấu trúc</span>
                {parsedStudioVocab.errors.length > 0 && <span className="ml-2 text-rose-600">({parsedStudioVocab.errors.length} dòng lỗi)</span>}
              </div>
            </div>
          </main>
        ) : (
          /* ===================== SẢNH CHÍNH (HUB DASHBOARD) ===================== */
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            <div className={`mb-6 rounded-3xl bg-gradient-to-r ${currentUnit.color || "from-indigo-600 to-sky-600"} p-6 text-white shadow-lg sm:p-8`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase mb-2">
                    Cambridge Pre-A1 Starters • {currentUnit.items.length} từ • {(currentUnit.sentences || []).length} câu cấu trúc
                  </span>
                  <h1 className="text-3xl font-black sm:text-4xl">{currentUnit.emoji} {currentUnit.title}</h1>
                </div>
                <button
                  onClick={() => setShowWordDrawer(true)}
                  className="rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-900 shadow hover:bg-slate-50"
                >
                  📚 Xem toàn bộ từ & IPA
                </button>
              </div>
            </div>

            {/* Category filter */}
            <div className="mb-5 flex flex-wrap gap-2">
              {GAME_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold transition ${
                    category === c.id ? "bg-slate-900 text-white shadow" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* 12 Games Grid */}
            <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleGames.map((g) => {
                const ok = roundItems.length >= g.minItems;
                return (
                  <button
                    key={g.id}
                    disabled={!ok}
                    onClick={() => {
                      playSound("click", settings.soundEnabled);
                      setActiveGameId(g.id);
                      setSummary(null);
                      setView("playing");
                    }}
                    className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-indigo-400 hover:shadow-md disabled:opacity-50"
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-3xl group-hover:scale-110 transition">{g.icon}</span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-black text-indigo-700 border border-indigo-200">{g.badge}</span>
                    </div>
                    <div className="mt-4">
                      <h3 className="text-lg font-black text-slate-900">{g.title}</h3>
                      <p className="mt-1 text-xs font-medium text-slate-500">{g.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 15 Units Grid */}
            <h2 className="mb-3 text-xl font-black text-slate-900">Chọn Unit ({allUnits.length} chủ đề)</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {allUnits.map((u) => {
                const active = u.id === selectedUnitId;
                return (
                  <button
                    key={u.id}
                    onClick={() => { setSelectedUnitId(u.id); playSound("click", settings.soundEnabled); }}
                    className={`rounded-2xl border-2 p-3 text-left transition ${active ? "border-indigo-600 bg-indigo-50 shadow-md" : "border-slate-200 bg-white hover:border-indigo-300"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{u.emoji}</span>
                      <span className="text-[11px] font-bold text-slate-500">{u.items.length} từ</span>
                    </div>
                    <div className="mt-1.5 truncate text-xs sm:text-sm font-extrabold text-slate-900">{u.title}</div>
                  </button>
                );
              })}
            </div>
          </main>
        )}
      </div>

      {/* ==================== DRAWER XEM TỪ VỰNG & IPA ==================== */}
      {showWordDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">{currentUnit.emoji} {currentUnit.title} ({currentUnit.items.length} từ)</h3>
              <button onClick={() => setShowWordDrawer(false)} className="rounded-xl bg-slate-100 px-3 py-1.5 font-bold">✕</button>
            </div>
            <input
              spellCheck={false}
              value={wordSearch}
              onChange={(e) => setWordSearch(e.target.value)}
              placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
              className="mb-3 rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <div className="flex-1 overflow-y-auto grid grid-cols-1 gap-2 sm:grid-cols-2">
              {currentUnit.items
                .filter((it) => it.word.toLowerCase().includes(wordSearch.toLowerCase()) || it.meaning.toLowerCase().includes(wordSearch.toLowerCase()))
                .map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-3xl">{it.emoji}</span>
                      <div className="min-w-0">
                        <div className="font-black text-slate-900">{it.word} <span className="text-[11px] font-bold text-indigo-600">({it.pos})</span></div>
                        {it.ipa && <div className="text-xs font-bold text-sky-700">{it.ipa}</div>}
                        <div className="text-xs text-slate-600 truncate">{it.meaning}</div>
                      </div>
                    </div>
                    <button onClick={() => speakText(it.word, settings)} className="rounded-xl bg-white p-2 text-sm shadow hover:bg-indigo-50">🔊</button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SCOREBOARD BAR (ẨN HOÀN TOÀN KHI Ở STUDIO) ==================== */}
      {view !== "studio" && (
        <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur px-3 py-2 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between gap-2">
              {!scoreboardCollapsed ? (
                <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
                  {teams.map((t) => {
                    const isActive = t.id === activeTeamId;
                    return (
                      <div
                        key={t.id}
                        onClick={() => setActiveTeamId(t.id)}
                        className={`flex cursor-pointer items-center justify-between gap-1 rounded-xl border px-2.5 py-1.5 transition ${isActive ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200" : "border-slate-200 bg-slate-50"}`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${t.badge}`} />
                          {editingTeamId === t.id ? (
                            <input
                              autoFocus
                              spellCheck={false}
                              value={t.name}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => setTeams(teams.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))}
                              onBlur={() => setEditingTeamId(null)}
                              onKeyDown={(e) => e.key === "Enter" && setEditingTeamId(null)}
                              className="w-16 rounded border border-indigo-400 bg-white px-1 text-xs font-bold"
                            />
                          ) : (
                            <button onClick={(e) => { e.stopPropagation(); setEditingTeamId(t.id); }} className="truncate text-xs font-extrabold text-slate-800">{t.name}</button>
                          )}
                        </div>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => handleTeamScore(t.id, -1)} className="h-6 w-6 rounded bg-slate-200 text-xs font-black">-</button>
                          <span className="min-w-[20px] text-center text-sm font-black">{t.score}</span>
                          <button onClick={() => handleTeamScore(t.id, 1)} className="h-6 w-6 rounded bg-indigo-100 text-xs font-black text-indigo-800">+1</button>
                          <button onClick={() => handleTeamScore(t.id, 5)} className="hidden md:inline-block h-6 px-1.5 rounded bg-amber-100 text-[10px] font-black text-amber-800">+5</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs font-bold text-slate-500">Bảng điểm đang thu gọn</div>
              )}

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setTeams(teams.map((x) => ({ ...x, score: 0 })))}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                  title="Reset điểm"
                >
                  ↺
                </button>
                <button
                  onClick={() => setScoreboardCollapsed((c) => !c)}
                  className="rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                >
                  {scoreboardCollapsed ? "▲ Mở điểm" : "▼ Thu gọn"}
                </button>
              </div>
            </div>
            <div className="mt-1 text-center text-[10px] text-slate-400">
              Sản phẩm giáo dục độc lập hỗ trợ ôn luyện từ vựng & cấu trúc câu định dạng Pre-A1 Starters (không phải ấn phẩm chính thức của Cambridge).
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}