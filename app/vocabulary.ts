export type VocabularyWord = {
  kana: string
  romaji: string
  alternatives?: string[]
  imageUrl: string
  imageAlt: string
  imageCaption: string
}

/** A word whose photo is public/words/<romaji>.webp. Sources are in public/words/CREDITS.md. */
function photoWord(kana: string, romaji: string, imageAlt: string, imageCaption: string): VocabularyWord {
  return { kana, romaji, imageUrl: `/words/${romaji}.webp`, imageAlt, imageCaption }
}

const saWords: VocabularyWord[] = [
  { kana: 'あさ', romaji: 'asa', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/01_%E3%81%82%E3%81%95-jTppiUtS5HZQHON7d77AQuxk74fbOf.webp', imageAlt: '東京の街並みとスカイツリーを照らす朝日', imageCaption: '東京の朝焼け' },
  { kana: 'あさごはん', romaji: 'asagohan', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/02_%E3%81%82%E3%81%95%E3%81%94%E3%81%AF%E3%82%93-7ux9EjIeyciBf6my4YEw8ISjAbuDYz.webp', imageAlt: '焼き魚、ごはん、みそ汁が並ぶ朝食', imageCaption: '朝ごはんの食卓' },
  { kana: 'さかな', romaji: 'sakana', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/03_%E3%81%95%E3%81%8B%E3%81%AA-80LLS4SSP7pIM6Bev7GYg2TqjCpBcf.webp', imageAlt: '魚市場の氷の上に並ぶ新鮮な魚', imageCaption: '魚市場の魚' },
  { kana: 'さくら', romaji: 'sakura', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/04_%E3%81%95%E3%81%8F%E3%82%89-2aVbTuBvOv0YBTBKc8TeS1GhisiItm.webp', imageAlt: '満開の桜並木の下を歩く人々', imageCaption: '満開の桜' },
  { kana: 'さとう', romaji: 'satou', alternatives: ['satō', 'sato'], imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/05_%E3%81%95%E3%81%A8%E3%81%86-YPesmKdYeJw5XzpKce6iujs4kpboiV.webp', imageAlt: '紅茶にスプーンで砂糖を入れる様子', imageCaption: '紅茶に砂糖を入れる' },
  { kana: 'さむい', romaji: 'samui', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/06_%E3%81%95%E3%82%80%E3%81%84-HIOPPlktN1vxQMoBbjfQNMkxaGZJnl.webp', imageAlt: '雪の降る街で寒そうに身を縮める女性', imageCaption: '寒い冬の街' },
  { kana: 'さようなら', romaji: 'sayounara', alternatives: ['sayōnara', 'sayonara'], imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/07_%E3%81%95%E3%82%88%E3%81%86%E3%81%AA%E3%82%89-sDjaJKl5QUa8GOk1jGB8N5duEZyukN.webp', imageAlt: '駅のホームで別れ際に手を振る二人', imageCaption: '駅でさようなら' },
  { kana: 'さき', romaji: 'saki', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/08_%E3%81%95%E3%81%8D-oLaEEFBQq66MDrQXqQkGNarYjLLbwY.webp', imageAlt: '公園で前方を指さす女性', imageCaption: '先を指さす' },
  { kana: 'さん', romaji: 'san', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/09_%E3%81%95%E3%82%93-eAOS3h2X8vAhcTSZ5RZaPkHK3pEF8s.webp', imageAlt: '木箱の上に並んだ三つのりんご', imageCaption: 'りんごが三つ' },
  { kana: 'さんぽ', romaji: 'sanpo', alternatives: ['sampo'], imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/10_%E3%81%95%E3%82%93%E3%81%BD-5zYcxrbNLNphSXZePg3z00H8V2HSjC.webp', imageAlt: '桜が咲く公園を散歩する二人', imageCaption: '公園の散歩' },
  { kana: 'かさ', romaji: 'kasa', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/11_%E3%81%8B%E3%81%95-Wcuelkl4soQVITG7N18ofXx5qsnyBZ.webp', imageAlt: '雨の街で傘をさして歩く女性', imageCaption: '雨の日の傘' },
  { kana: 'たくさん', romaji: 'takusan', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/12_%E3%81%9F%E3%81%8F%E3%81%95%E3%82%93-ugkEyauRskyo4obufGGtJmSBDzEs0T.webp', imageAlt: '祭りの会場にたくさん並ぶ赤い提灯と人々', imageCaption: '提灯がたくさん' },
  { kana: 'うるさい', romaji: 'urusai', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/13_%E3%81%86%E3%82%8B%E3%81%95%E3%81%84-zeMfmxkd9lORhkbIpNG2arH9QmFUv7.webp', imageAlt: '人混みでにぎわう都市の交差点', imageCaption: '人通りの多い街' },
  { kana: 'ちいさい', romaji: 'chiisai', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/14_%E3%81%A1%E3%81%84%E3%81%95%E3%81%84-44V7A8irZYt92F5lC4lQtuDfXWesK1.webp', imageAlt: 'スニーカーの横に座る小さな子犬', imageCaption: '小さい子犬' },
  { kana: 'やさい', romaji: 'yasai', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/15_%E3%82%84%E3%81%95%E3%81%84-GD0vL43MAYYnEs6TX1RZAbaNtnbaA0.webp', imageAlt: '市場に並ぶ大根やにんじんなどの野菜', imageCaption: '新鮮な野菜' },
  { kana: 'おかあさん', romaji: 'okaasan', alternatives: ['okāsan'], imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/16_%E3%81%8A%E3%81%8B%E3%81%82%E3%81%95%E3%82%93-BBWeE5mkGGo3un1zWUuMDaRSoXxwKC.webp', imageAlt: '子どもを抱きしめる母親', imageCaption: 'おかあさんと子ども' },
  { kana: 'おとうさん', romaji: 'otousan', alternatives: ['otōsan'], imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/17_%E3%81%8A%E3%81%A8%E3%81%86%E3%81%95%E3%82%93-pMbek4k3dGvozZ04tz56jZs0qa0imW.webp', imageAlt: '子どもを肩に乗せて笑う父親', imageCaption: 'おとうさんと子ども' },
  { kana: 'おばさん', romaji: 'obasan', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/18_%E3%81%8A%E3%81%B0%E3%81%95%E3%82%93-3EdbMMAq0j5bHTnMGes7tv9mfjyexw.webp', imageAlt: '焼き菓子を持って微笑む女性', imageCaption: 'おばさんのおもてなし' },
  { kana: 'おじさん', romaji: 'ojisan', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/19_%E3%81%8A%E3%81%98%E3%81%95%E3%82%93-8qJyvq1hGTtMFGPWHMJSvdf4ciGV6f.webp', imageAlt: '木々の下で笑う男性', imageCaption: 'おじさんの笑顔' },
  { kana: 'みなさん', romaji: 'minasan', imageUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/20_%E3%81%BF%E3%81%AA%E3%81%95%E3%82%93-C8kxK5Bdb7uU9BGH8xds8XTVqHW1kN.webp', imageAlt: '東京スカイツリーの前で手を振る大勢の人々', imageCaption: 'みなさんで記念撮影' },
]

const aWords: VocabularyWord[] = [
  photoWord('あめ', 'ame', '雨の夜にさす赤い傘', '雨の日の傘'),
  photoWord('あかい', 'akai', 'つやのある赤いりんご', '赤いりんご'),
  photoWord('あおい', 'aoi', '草原の上に広がる青い空', '青い空'),
  photoWord('あたま', 'atama', '髪を結んだ人の頭の後ろ姿', '頭の後ろ姿'),
  photoWord('あし', 'ashi', '木の床に立つはだしの足', 'はだしの足'),
  photoWord('あき', 'aki', '赤く色づいたもみじの葉', '秋のもみじ'),
  photoWord('あり', 'ari', '大きく写したありの体', '小さなあり'),
  photoWord('あひる', 'ahiru', '草の上を歩く黄色いひな鳥', 'あひるのひな'),
  photoWord('あかちゃん', 'akachan', '赤ちゃんの小さな足', '赤ちゃんの足'),
  photoWord('あつい', 'atsui', '手袋の手で持つ熱いコーヒー', '熱いコーヒー'),
  photoWord('あまい', 'amai', 'チョコレートケーキ', '甘いケーキ'),
  photoWord('あるく', 'aruku', '横断歩道を歩く人たちの足', '道を歩く'),
  photoWord('あそぶ', 'asobu', '夕方の浜辺で遊ぶ二人の子ども', '浜辺で遊ぶ'),
  photoWord('あらう', 'arau', '水道の水で手を洗う様子', '手を洗う'),
  photoWord('あさがお', 'asagao', '水滴のついた紫のあさがお', 'あさがおの花'),
  photoWord('あくしゅ', 'akushu', '握手をする二人の手', '握手をする'),
  photoWord('あわ', 'awa', '空中に浮かぶしゃぼん玉の泡', 'しゃぼん玉の泡'),
]

const iWords: VocabularyWord[] = [
  photoWord('いぬ', 'inu', '雪の中にいる茶色い犬', '雪の中の犬'),
  photoWord('いえ', 'ie', '明かりのついた二階建ての家', '明るい家'),
  photoWord('いし', 'ishi', 'たくさんの丸い石', '丸い石'),
  photoWord('いす', 'isu', '机のそばにある木のいす', '木のいす'),
  photoWord('いちご', 'ichigo', 'たくさんの赤いいちご', '新鮮ないちご'),
  photoWord('いけ', 'ike', 'すいれんの花が咲く池', '花の咲く池'),
  photoWord('いるか', 'iruka', '海を泳ぐいるか', '泳ぐいるか'),
  photoWord('いと', 'ito', '色とりどりの糸巻き', 'いろいろな糸'),
  photoWord('いも', 'imo', '切ったさつまいも', 'さつまいも'),
  photoWord('すいか', 'suika', '三角に切ったすいか', '夏のすいか'),
  photoWord('おいしい', 'oishii', '焼きたてのピザ', 'おいしいピザ'),
  photoWord('たいよう', 'taiyou', '野原の上にかがやく太陽', '野原と太陽'),
]

const uWords: VocabularyWord[] = [
  photoWord('うみ', 'umi', '白い波が立つ青い海', '青い海'),
  photoWord('うし', 'ushi', '牧場に立つ牛', '牧場の牛'),
  photoWord('うま', 'uma', '茶色い馬の顔', '茶色い馬'),
  photoWord('うさぎ', 'usagi', '草の上に座るうさぎ', 'かわいいうさぎ'),
  photoWord('うた', 'uta', 'マイクを持って歌う人', '歌を歌う'),
  photoWord('うどん', 'udon', '太いめんのうどん', '温かいうどん'),
  photoWord('うで', 'ude', '腕時計をつけた腕', '腕と時計'),
  photoWord('うちゅう', 'uchuu', '天の川が見える星空', '星と宇宙'),
  photoWord('ぼうし', 'boushi', '草の上に置いた麦わら帽子', '麦わら帽子'),
  photoWord('ぶどう', 'budou', '木に実ったぶどう', 'ぶどうの実'),
  photoWord('きゅうり', 'kyuuri', 'ざるに入ったきゅうり', '新鮮なきゅうり'),
  photoWord('がっこう', 'gakkou', '木々に囲まれたれんがの校舎', '学校の建物'),
  photoWord('ひこうき', 'hikouki', '空港に止まっている飛行機', '空港の飛行機'),
  photoWord('ゆうひ', 'yuuhi', '海に沈む夕日', '海の夕日'),
]

const allWords = [...saWords, ...aWords, ...iWords, ...uWords]

/** Picks words already written for another kana. */
function reuse(...kana: string[]) {
  return kana.map((name) => {
    const word = allWords.find((candidate) => candidate.kana === name)
    if (!word) throw new Error(`Unknown word: ${name}`)
    return word
  })
}

// 20 words per kana. Words that start with the kana come before words that only contain it.
export const vocabularyByKana: Record<string, VocabularyWord[]> = {
  あ: [...aWords, ...reuse('あさ', 'あさごはん', 'おかあさん')],
  い: [...iWords, ...reuse('あかい', 'あおい', 'あつい', 'あまい', 'さむい', 'ちいさい', 'うるさい', 'やさい')],
  う: [...uWords, ...reuse('うるさい', 'あらう', 'たいよう', 'さとう', 'さようなら', 'おとうさん')],
  さ: saWords,
}
