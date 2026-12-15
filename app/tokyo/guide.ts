/*
 * Phrases are [English, Japanese, reading, romaji]. Readings are spaced kana for beginners.
 * A word to study is in square brackets: [えき], surface:lemma in brackets for a conjugated form, or
 * surface:kana/kanji when the kanji is needed to pick between homographs.
 * Facts that change (deadlines, phone numbers) were checked against the linked source on CHECKED_ON.
 */
export const CHECKED_ON = '2026-12-15'

export type PhraseSource = readonly [english: string, japanese: string, reading: string, romaji: string]
export type StopSource = {
  id: string
  name: string
  japanese: string
  /** Spoken instead of the kanji, which speech engines often misread for place names. */
  reading: string
  /** [longitude, latitude], from OpenStreetMap. */
  at: readonly [number, number]
  task: string
  guide: string
  tip: string
  link?: { label: string; href: string }
  phrases: readonly PhraseSource[]
}
export type TourSource = { id: 'travel' | 'living'; label: string; summary: string; stops: readonly StopSource[] }

export const TOURS: readonly TourSource[] = [
  {
    id: 'travel',
    label: 'Travel',
    summary: 'A first visit, from landing at Haneda to a night out in Shinjuku.',
    stops: [
      {
        id: 'haneda', name: 'Haneda Airport', japanese: '羽田空港', reading: 'はねだくうこう', at: [139.76865, 35.54389],
        task: 'Arrive and get into the city',
        guide: 'Terminal 3 handles most international flights. Both the monorail and the Keikyu line run from here into Tokyo.',
        tip: 'Get a transit IC card before your first train, and keep some cash.',
        phrases: [
          ['Where is the station?', '駅はどこですか。', '[えき]は [どこ]ですか。', 'eki wa doko desu ka'],
          ['One ticket, please.', '切符を一枚お願いします。', '[きっぷ]を いちまい おねがいします。', 'kippu o ichimai onegai shimasu'],
          ['Does this train go to Tokyo Station?', 'この電車は東京駅に行きますか。', 'この [でんしゃ]は とうきょう[えき]に [いきます:いく/行く]か。', 'kono densha wa toukyou eki ni ikimasu ka'],
          ['I have two bags.', '荷物が二つあります。', '[にもつ]が [ふたつ] あります。', 'nimotsu ga futatsu arimasu'],
        ],
      },
      {
        id: 'tokyo-station', name: 'Tokyo Station', japanese: '東京駅', reading: 'とうきょうえき', at: [139.76672, 35.68223],
        task: 'Change trains and find your exit',
        guide: 'The red-brick Marunouchi side faces the Imperial Palace. The Yaesu side is closer to the Shinkansen and highway buses.',
        tip: 'Find your exit name before leaving the platform. The two sides are a long walk apart.',
        phrases: [
          ['Where is the exit?', '出口はどこですか。', '[でぐち]は [どこ]ですか。', 'deguchi wa doko desu ka'],
          ['Is it on the right or the left?', '右ですか、左ですか。', '[みぎ]ですか、[ひだり]ですか。', 'migi desu ka, hidari desu ka'],
          ['Where is the toilet?', 'トイレはどこですか。', '[トイレ]は [どこ]ですか。', 'toire wa doko desu ka'],
          ['I would like a map, please.', '地図をください。', '[ちず]を ください。', 'chizu o kudasai'],
        ],
      },
      {
        id: 'asakusa', name: 'Sensō-ji, Asakusa', japanese: '浅草寺', reading: 'せんそうじ', at: [139.79553, 35.7134],
        task: 'Visit a temple',
        guide: 'Walk through Kaminarimon gate and along the Nakamise shops to Tokyo’s oldest temple.',
        tip: 'At a Buddhist temple, put your hands together quietly. Do not clap.',
        phrases: [
          ['May I take a photo?', '写真を撮ってもいいですか。', '[しゃしん]を [とっても:とる/撮る] いいですか。', 'shashin o totte mo ii desu ka'],
          ['How old is this temple?', 'このお寺はどのくらい古いですか。', 'この お[てら]は どのくらい [ふるい]ですか。', 'kono otera wa dono kurai furui desu ka'],
          ['It is very pretty.', 'とてもきれいですね。', 'とても [きれい]ですね。', 'totemo kirei desu ne'],
          ['How much is this souvenir?', 'このお土産はいくらですか。', 'この お[みやげ]は [いくら]ですか。', 'kono omiyage wa ikura desu ka'],
        ],
      },
      {
        id: 'ueno', name: 'Ueno Park', japanese: '上野公園', reading: 'うえのこうえん', at: [139.77383, 35.71529],
        task: 'Spend a day at the park and museums',
        guide: 'Several national museums, a zoo and a large lotus pond share one park, which is famous for cherry blossom.',
        tip: 'Many museums close on Mondays, so check the one you want first.',
        phrases: [
          ['Where is the museum?', '博物館はどこですか。', '[はくぶつかん]は [どこ]ですか。', 'hakubutsukan wa doko desu ka'],
          ['What time does it close?', '何時に閉まりますか。', 'なんじに [しまります:しまる/閉まる]か。', 'nanji ni shimarimasu ka'],
          ['Two adults and one child, please.', '大人二人、子供一人お願いします。', '[おとな] ふたり、[こども] [ひとり] おねがいします。', 'otona futari, kodomo hitori onegai shimasu'],
          ['May I rest here?', 'ここで休んでもいいですか。', 'ここで [やすんでも:やすむ/休む] いいですか。', 'koko de yasunde mo ii desu ka'],
        ],
      },
      {
        id: 'akihabara', name: 'Akihabara', japanese: '秋葉原', reading: 'あきはばら', at: [139.77516, 35.69716],
        task: 'Shop for electronics and hobbies',
        guide: 'Electronics, games, anime and secondhand hobby shops fill the streets around the station.',
        tip: 'Bring your passport for tax-free shopping, and check the voltage before buying appliances.',
        phrases: [
          ['I am looking for a camera.', 'カメラを探しています。', '[カメラ]を [さがして:さがす/探す] います。', 'kamera o sagashite imasu'],
          ['Is there a cheaper one?', 'もっと安いのはありますか。', 'もっと [やすい]のは ありますか。', 'motto yasui no wa arimasu ka'],
          ['Can I use a card?', 'カードは使えますか。', '[カード]は [つかえます:つかう]か。', 'kaado wa tsukaemasu ka'],
          ['A receipt, please.', 'レシートをください。', 'レシートを ください。', 'reshiito o kudasai'],
        ],
      },
      {
        id: 'tsukiji', name: 'Tsukiji Outer Market', japanese: '築地場外市場', reading: 'つきじ じょうがいしじょう', at: [139.77047, 35.66539],
        task: 'Order food',
        guide: 'The wholesale market moved to Toyosu, but this outer market still has food stalls and kitchen shops.',
        tip: 'Go in the morning. Eat at the shop where you bought the food instead of while walking.',
        phrases: [
          ['What do you recommend?', 'おすすめは何ですか。', 'おすすめは [なん:なに]ですか。', 'osusume wa nan desu ka'],
          ['I cannot eat shrimp.', 'えびが食べられません。', '[えび]が [たべられません:たべる]。', 'ebi ga taberaremasen'],
          ['Water, please.', 'お水をください。', 'お[みず]を ください。', 'omizu o kudasai'],
          ['It was delicious.', 'おいしかったです。', '[おいしかった:おいしい]です。', 'oishikatta desu'],
        ],
      },
      {
        id: 'meiji', name: 'Meiji Jingu', japanese: '明治神宮', reading: 'めいじじんぐう', at: [139.69963, 35.67484],
        task: 'Visit a shrine',
        guide: 'A wide gravel path leads through a planted forest to the shrine, a few minutes from Harajuku.',
        tip: 'At this shrine, bow twice, clap twice, make your wish and bow once more.',
        phrases: [
          ['Is the shrine far from here?', '神社はここから遠いですか。', '[じんじゃ]は ここから [とおい]ですか。', 'jinja wa koko kara tooi desu ka'],
          ['Can I walk there?', '歩いて行けますか。', '[あるいて:あるく] [いけます:いく/行く]か。', 'aruite ikemasu ka'],
          ['This forest is quiet.', 'この森は静かですね。', 'この [もり]は [しずか]ですね。', 'kono mori wa shizuka desu ne'],
          ['Where can I wash my hands?', 'どこで手を洗えますか。', '[どこ]で [て]を [あらえます:あらう]か。', 'doko de te o araemasu ka'],
        ],
      },
      {
        id: 'shibuya', name: 'Shibuya Crossing', japanese: '渋谷スクランブル交差点', reading: 'しぶや スクランブルこうさてん', at: [139.7005, 35.6595],
        task: 'Meet people and ask for directions',
        guide: 'One of the busiest pedestrian crossings anywhere, next to the Hachikō statue where people like to meet.',
        tip: 'Do not stop in the crossing for photos. The buildings around it have better views.',
        phrases: [
          ['I am meeting a friend.', '友達に会います。', '[ともだち]に [あいます:あう/会う]。', 'tomodachi ni aimasu'],
          ['I am lost.', '道に迷いました。', '[みち]に まよいました。', 'michi ni mayoimashita'],
          ['Turn left at the traffic light.', '信号を左に曲がってください。', '[しんごう]を [ひだり]に [まがって:まがる] ください。', 'shingou o hidari ni magatte kudasai'],
          ['I will be a little late.', '少し遅れます。', '[すこし] [おくれます:おくれる/遅れる]。', 'sukoshi okuremasu'],
        ],
      },
      {
        id: 'shinjuku', name: 'Shinjuku', japanese: '新宿', reading: 'しんじゅく', at: [139.6996, 35.69222],
        task: 'Eat out and get back at night',
        guide: 'A huge transport hub with department stores, small restaurant alleys and free views from the government building.',
        tip: 'Trains stop around midnight, so check the last one. Never follow street touts into a bar.',
        phrases: [
          ['A table for two, please.', '二人です。', 'ふたりです。', 'futari desu'],
          ['When is the last train?', '最後の電車は何時ですか。', '[さいご:さいご/最後]の [でんしゃ]は なんじですか。', 'saigo no densha wa nanji desu ka'],
          ['Please call a taxi.', 'タクシーを呼んでください。', '[タクシー]を [よんで:よぶ] ください。', 'takushii o yonde kudasai'],
          ['To this hotel, please.', 'このホテルまでお願いします。', 'この [ホテル]まで おねがいします。', 'kono hoteru made onegai shimasu'],
        ],
      },
    ],
  },
  {
    id: 'living',
    label: 'Living',
    summary: 'Your first weeks as a resident, from finding a room to being ready for an earthquake.',
    stops: [
      {
        id: 'takadanobaba', name: 'Takadanobaba', japanese: '高田馬場', reading: 'たかだのばば', at: [139.70447, 35.71348],
        task: 'Find a room',
        guide: 'A student area with many language schools and rental agents, used here as an example of a room search.',
        tip: 'Ask for the total move-in cost: deposit, key money, agent fee, guarantor company and insurance.',
        phrases: [
          ['I am looking for a room.', '部屋を探しています。', '[へや]を [さがして:さがす/探す] います。', 'heya o sagashite imasu'],
          ['How much is the rent?', '家賃はいくらですか。', '[やちん:やちん/家賃]は [いくら]ですか。', 'yachin wa ikura desu ka'],
          ['Is it close to the station?', '駅から近いですか。', '[えき]から [ちかい]ですか。', 'eki kara chikai desu ka'],
          ['Can foreigners rent it?', '外国人でも借りられますか。', '[がいこくじん:がいこくじん/外国人]でも [かりられます:かりる/借りる]か。', 'gaikokujin demo kariraremasu ka'],
        ],
      },
      {
        id: 'ward-office', name: 'Shinjuku City Office', japanese: '新宿区役所', reading: 'しんじゅくくやくしょ', at: [139.70345, 35.69386],
        task: 'Register your address',
        guide: 'Register at the office of the ward you live in within 14 days of settling at your address. Health insurance and pension desks are in the same system.',
        tip: 'Bring your residence card and passport. Use your own ward’s office, as this one is only for Shinjuku residents.',
        link: { label: 'Shinjuku guide for foreign residents', href: 'https://www.foreign.city.shinjuku.lg.jp/en/' },
        phrases: [
          ['I moved here.', '引っ越してきました。', '[ひっこして:ひっこす/引っ越す] きました。', 'hikkoshite kimashita'],
          ['I want to register my address.', '住所の登録をしたいです。', '[じゅうしょ:じゅうしょ/住所]の [とうろく:とうろく/登録]を したいです。', 'juusho no touroku o shitai desu'],
          ['Please write it here for me.', 'ここに書いてください。', 'ここに [かいて:かく/書く] ください。', 'koko ni kaite kudasai'],
          ['Is there someone who speaks English?', '英語が分かる人はいますか。', '[えいご]が [わかる] [ひと]は いますか。', 'eigo ga wakaru hito wa imasu ka'],
        ],
      },
      {
        id: 'post-office', name: 'Shinjuku Post Office', japanese: '新宿郵便局', reading: 'しんじゅくゆうびんきょく', at: [139.69683, 35.69026],
        task: 'Send mail and handle money',
        guide: 'Post offices handle parcels and mail forwarding, and many also offer Japan Post Bank accounts.',
        tip: 'Put your name on your mailbox, or official letters may be sent back.',
        phrases: [
          ['I want to send this parcel.', 'この小包を送りたいです。', 'この [こづつみ]を [おくりたい:おくる/送る]です。', 'kono kozutsumi o okuritai desu'],
          ['One stamp, please.', '切手を一枚ください。', '[きって]を いちまい ください。', 'kitte o ichimai kudasai'],
          ['I want to open a bank account.', '銀行の口座を開きたいです。', '[ぎんこう]の こうざを [ひらきたい:ひらく/開く]です。', 'ginkou no kouza o hirakitai desu'],
          ['When will it arrive?', 'いつ着きますか。', '[いつ:いつ/何時] [つきます:つく]か。', 'itsu tsukimasu ka'],
        ],
      },
      {
        id: 'togoshi', name: 'Togoshi-Ginza', japanese: '戸越銀座商店街', reading: 'とごしぎんざ しょうてんがい', at: [139.72018, 35.61391],
        task: 'Shop and get on with neighbors',
        guide: 'A long neighborhood shopping street with greengrocers, butchers, drugstores and cheap snacks.',
        tip: 'Garbage days and sorting rules differ by ward and even by block. Read the sign where you put it out.',
        phrases: [
          ['When is garbage day?', 'ゴミの日はいつですか。', '[ゴミ]の ひは [いつ:いつ/何時]ですか。', 'gomi no hi wa itsu desu ka'],
          ['I do not need a bag.', '袋はいりません。', '[ふくろ]は いりません。', 'fukuro wa irimasen'],
          ['Where are the eggs?', '卵はどこですか。', '[たまご]は [どこ]ですか。', 'tamago wa doko desu ka'],
          ['I just moved next door.', '隣に引っ越してきました。', '[となり]に [ひっこして:ひっこす/引っ越す] きました。', 'tonari ni hikkoshite kimashita'],
        ],
      },
      {
        id: 'hospital', name: 'National Center for Global Health and Medicine', japanese: '国立国際医療センター', reading: 'こくりつ こくさい いりょうセンター', at: [139.7163, 35.70293],
        task: 'See a doctor',
        guide: 'Start at a neighborhood clinic for everyday illness. Large hospitals like this one may charge extra without a referral.',
        tip: 'Call 119 for an ambulance. If you are unsure, call #7119 for advice.',
        link: { label: 'How to call an ambulance in Tokyo', href: 'https://www.hokeniryo.metro.tokyo.lg.jp/iryo/iryo_hoken/medical_info_eng/emergency_call' },
        phrases: [
          ['I have a fever.', '熱があります。', '[ねつ]が あります。', 'netsu ga arimasu'],
          ['My head hurts.', '頭が痛いです。', '[あたま]が [いたい:いたい/痛い]です。', 'atama ga itai desu'],
          ['I have an allergy.', 'アレルギーがあります。', '[アレルギー]が あります。', 'arerugii ga arimasu'],
          ['Please call an ambulance.', '救急車を呼んでください。', 'きゅうきゅうしゃを [よんで:よぶ] ください。', 'kyuukyuusha o yonde kudasai'],
        ],
      },
      {
        id: 'immigration', name: 'Tokyo Regional Immigration Services Bureau', japanese: '東京出入国在留管理局', reading: 'とうきょう しゅつにゅうこく ざいりゅうかんりきょく', at: [139.75662, 35.62822],
        task: 'Keep your residence status valid',
        guide: 'Extensions and changes of residence status are filed here or online. Requirements depend on your status.',
        tip: 'Check the official page before you go. Document lists and language requirements change.',
        link: { label: 'Immigration Services Agency support portal', href: 'https://www.moj.go.jp/isa/support/portal/index.html' },
        phrases: [
          ['I want to extend my period of stay.', '在留期間を延長したいです。', 'ざいりゅう [きかん:きかん/期間]を [えんちょう:えんちょう/延長] したいです。', 'zairyuu kikan o enchou shitai desu'],
          ['Which documents do I need?', 'どの書類が必要ですか。', 'どの [しょるい:しょるい/書類]が [ひつよう]ですか。', 'dono shorui ga hitsuyou desu ka'],
          ['How long will it take?', 'どのくらい時間がかかりますか。', 'どのくらい [じかん]が かかりますか。', 'dono kurai jikan ga kakarimasu ka'],
          ['Please say it more slowly.', 'もう少しゆっくり話してください。', 'もう [すこし] [ゆっくり] [はなして:はなす/話す] ください。', 'mou sukoshi yukkuri hanashite kudasai'],
        ],
      },
      {
        id: 'bosai', name: 'Ikebukuro Life Safety Learning Center', japanese: '池袋防災館', reading: 'いけぶくろ ぼうさいかん', at: [139.70692, 35.72804],
        task: 'Be ready for an earthquake',
        guide: 'The fire department lets residents practice for earthquakes, smoke and fire here. Book ahead.',
        tip: 'Find the evacuation site near your home, keep water at home and learn the 171 message dial.',
        link: { label: 'NTT disaster message dial (171)', href: 'https://www.ntt-east.co.jp/en/saigai/voice171/' },
        phrases: [
          ['It is an earthquake.', '地震です。', '[じしん]です。', 'jishin desu'],
          ['Where is the evacuation site?', '避難場所はどこですか。', '[ひなん:ひなん/避難] [ばしょ]は [どこ]ですか。', 'hinan basho wa doko desu ka'],
          ['Please help me.', '助けてください。', '[たすけて:たすける] ください。', 'tasukete kudasai'],
          ['There is a fire.', '火事です。', '[かじ:かじ/火事]です。', 'kaji desu'],
        ],
      },
    ],
  },
]

export const EMERGENCY = [
  { number: '110', label: 'Police' },
  { number: '119', label: 'Fire and ambulance' },
  { number: '#7119', label: 'Unsure if you need an ambulance' },
  { number: '050-3816-2787', label: 'Japan Visitor Hotline, 24 hours' },
]
