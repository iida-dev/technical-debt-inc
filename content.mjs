function asset(name,icon,description,effect){
 return {name,icon,description,effect}
}
const core={
 test:asset('自動テスト','✓','負債を削る仕事のダメージ−6。OS更新では互換分岐の障害を自動解決',{save:6,types:['refactor']}),
 review:asset('コードレビュー','目','飯田と腐佐田の新規負債−2。開発や大がかりな改善を負債が8多くても選べる',{prevent:2,freedom:8}),
 ci:asset('CI/CD','▶','開発・保守をこなすたびに自動化が定着し、以後その仕事のダメージがさらに1減る（最大4）',{automation:4,types:['develop','maintain']}),
 ai:asset('AI補完','✦','応急処置の収入＋5万、負債＋2',{income:5,risk:2,types:['patch']}),
 lib:asset('共通ライブラリ','箱','開発と改善のダメージ−3',{save:3,types:['develop','refactor']}),
 docs:asset('設計ノート','本','開発と保守のダメージ−4。担当者の定年時にはサーバーへのアクセスを復旧',{save:4,types:['develop','maintain']}),
 docker:asset('コンテナ','▤','改善・保守のダメージ−7。OS更新時に印刷停止からの障害連鎖を防ぐ',{save:7,types:['refactor','maintain']}),
 logs:asset('監視基盤','波','保守と応急処置のダメージ−5。担当者の定年時に障害の連鎖を防ぐ',{save:5,types:['maintain','patch']}),
 split:asset('疎結合設計','◇','改善で削減する負債がさらに3増える。行き詰まると「切り出して段階修正」を選べる',{clean:3,types:['refactor']}),
 modern:asset('新基盤アオバ','葉','開発や大がかりな改善を負債が20多くても選べる。行き詰まったら段階移行、最終障害では本番切り替えが可能',{freedom:20}),
 master:asset('秘伝のマクロ','鍵','応急処置の収入＋10万、負債＋3。レビューや型安全と組み合わせて負債を抑えられる',{income:10,risk:3,types:['patch']}),
 sleep:asset('定時退社文化','月','休むと回復HP＋6',{heal:6,types:['rest']}),
 support:asset('保守契約','￥','通常週の継続売上＋4万',{rent:4}),
 type:asset('型安全','盾','飯田が作る負債−3。最終章の障害連鎖を防ぐ',{prevent:3,personal:true})
}
export const crew=[
 {name:'金田',role:'社長・60歳',line:'現金が一番や。二番は、現金を稼いでくれる社員や！'},
 {name:'腐佐田',role:'プログラマ・50歳',line:'金田さんとは二十年だ。動く所は触らない。増やすだけ。'},
 {name:'飯田',role:'プログラマ・30歳',line:'入社初日。僕の前任者、変数名が全部ローマ字一文字だ。'}
]
export const shopAssets={
 coffee:{...asset('純金コーヒー機','杯','入金のたびにHP+2（同僚の入金も対象）',{toast:2}),price:23},
 pc:{...asset('爆速開発PC','電','通常週のダメージを2軽減',{save:2}),price:26},
 lint:{...asset('コピペ検知器','双','腐佐田の追加負債を毎回3抑制',{catch:3}),price:17},
 ide:{...asset('有償IDE','刃','負債を削った後、次にダメージを受ける開発でダメージを8軽減',{boost:8}),price:16},
 audit:{...asset('外部技術顧問','顧','負債20ごとにダメージを1軽減、最大5',{scale:20}),price:21},
 bot:{...asset('夜間自動運転','夜','通常週の固定費を3万節約',{rent:3}),price:22}
}
export const assets={...core,...shopAssets}
export const services=[
 {name:'温泉で慰労',icon:'湯',price:16,hp:21},
 {name:'高級焼肉',icon:'肉',price:10,hp:12},
 {name:'外注で共通化',icon:'匠',price:17,remove:15},
 {name:'重複コード監査',icon:'掃',price:9,remove:8}
]
export const bosses=[
 {title:'OS大型更新',who:1,text:'うちの伝票だけ、印刷すると真っ白になるんだ。',monster:0,shock:18,issue:'廃止予定の印刷命令'},
 {title:'保守担当の定年',who:1,text:'定年の人から鍵を預かった。で、どのサーバーの鍵だ？',monster:1,shock:12,issue:'持ち主のいない手順'},
 {title:'旧基盤クルミの廃止',who:2,text:'明朝一番の請求書、いつも通り出せるよね？',monster:3,shock:12,issue:'旧ランタイムへの依存'}
]
// Time is in hours. Unresolved issues settle together when the shift ends.
export const incidents=[
 {hours:7,chain:{source:0,after:3,prevent:'docker',issue:{name:'印刷待ちで受付が詰まる',time:2,patch:5,loss:{hp:8,money:8}}},issues:[
   {name:'印刷ドライバが停止',time:3,patch:5,loss:{money:19},fast:'docker'},
   {name:'再試行が止まらない',time:2,patch:4,loss:{hp:18},fast:'logs'},
   {name:'互換分岐が増殖',time:2,patch:6,loss:{debt:13},auto:'test'},
   {name:'支店の印刷受付が停止',time:3,patch:5,loss:{sales:5},fast:'ci'}
 ]},
 {hours:8,chain:{source:1,after:3,prevent:'logs',issue:{name:'翌月分まで締め処理が停止',time:2,patch:6,loss:{money:12,debt:6}}},issues:[
   {name:'本番サーバーに入れない',time:3,patch:5,loss:{hp:24},auto:'docs'},
   {name:'締め処理の手順が不明',time:3,patch:7,loss:{debt:17},fast:'logs'},
   {name:'保守窓口が引き継がれていない',time:2,patch:5,loss:{money:24},fast:'support'},
   {name:'月次請求の担当者が不在',time:3,patch:6,loss:{sales:6},fast:'review'}
 ]},
 {hours:9,chain:{source:2,after:4,prevent:'type',issue:{name:'旧形式が新しい帳票にも混ざる',time:2,patch:7,loss:{money:16,debt:8}}},issues:[
   {name:'旧ランタイムが起動しない',time:4,critical:true,limit:59,migrate:'modern',loss:{hp:36}},
   {name:'移行先で請求額がずれる',time:3,patch:7,loss:{hp:24,money:46},fast:'test'},
   {name:'旧形式のデータが残る',time:3,patch:8,loss:{debt:22},fast:'type'},
   {name:'支店との連携が切断',time:2,patch:6,loss:{hp:22,money:30,debt:12},fast:'split'}
 ]}
]
export const chapters=['日常の開発と保守','ふくらむ製品','旧基盤からの脱出']
// Choice fields are HP, gross receipts in 万円, new debt, and optional asset.
function c(label,hp,money,debt=0,asset='',type){
 return {label,hp,money,debt,asset,type:type??(debt<0?'refactor':debt>0?'patch':hp<0?'develop':hp>=10?'rest':'maintain')}
}
function event(title,who,text,...choices){return {title,who,text,choices}}
export const pools={
 sales:[
 event('全国チェーンの大口案件',2,'前金で全店分や！ 腐佐田なら週末までに出すぞ。',
 c('徹夜で全店に展開',-17,43),c('腐佐田に倣って複製',-5,35,5),c('店舗差を部品にする',-7,5,-1,'lib')),
 event('金曜夕方の仕様変更',0,'端数の扱いだけだよ。小数点の向こうの話。',
 c('例外を一行足す',-3,31,4,'','patch'),c('過去の請求も検算',-13,34,-1),c('丸め方を仕様書に',-4,7,0,'docs','maintain')),
 event('新製品の実演',0,'来期の給料がかかってる。見本だけでも。',
 c('動く範囲で有料実演',-8,25),c('既存製品に画面をかぶせる',-4,40,6),c('自動配信を先に作る',-5,3,0,'ci','maintain')),
 event('一社だけの特別版',2,'その一社が、最初のお客さんなんだ。',
 c('有料オプションにする',-12,38,1,'','develop'),c('契約内で引き受ける',4,14,3),c('拡張口を切り出す',-9,10,-2,'split')),
 event('倉庫の夜間バッチ',1,'触らないでね。午前二時にだけ通る分岐なんだ。',
 c('サーバーを借りて間に合わせる',1,19,1),c('一晩付き添う',-16,42),c('旧マクロを借りる',-3,22,2,'master')),
 event('他社からの乗り換え',2,'十年分の履歴も一緒に引っ越したいって。',
 c('移行ツールを売る',-14,41,-1),c('手作業は外に頼む',5,11),c('一括変換で押し切る',-5,32,4)),
 event('月末の駆け込み発注',0,'今日中なら現金でくれるんや。現金やぞ、飯田！',
 c('先に保守契約を結ぶ',-4,8,1,'support','maintain'),c('一人で仕上げる',-15,44,1,'','develop'),c('既存画面を流用',-3,29,3)),
 event('帳票の多言語化',2,'海外支店で使えるなら契約が倍になるよ。',
 c('翻訳を外注する',3,16),c('文言を直書き',-4,38,5),c('全画面を辞書化',-14,31,-3))
 ],
 trouble:[
 event('本番だけで起きる障害',1,'僕の環境だと、何度やっても動くんだよ。',
 c('再起動して様子を見る',-4,10,3),c('同じ環境を作る',-10,-3,-2,'docker'),c('保守会社に任せて眠る',13,-11,0,'','rest')),
 event('二重請求の疑い',0,'腐佐田の二度刷り機能、入金まで二度になっとらんか？',
 c('全件を目で追う',-15,14,-2),c('ログを集約する',-7,-3,-1,'logs'),c('返金窓口を外注',8,-9,0,'','maintain')),
 event('コピペの増殖',1,'八画面に貼っといたよ。飯田君、九枚目は任せた。',
 c('腐佐田の八分岐を統合',-12,18,-7),c('差分を一緒に読む',-5,2,0,'review','maintain'),c('検索置換で定時退社',8,10,4)),
 event('依存ライブラリの警告',1,'更新すると、隣の部品が動かなくなるよ。',
 c('保守延長を購入',10,-9,1),c('依存ごと外す',-14,4,-11),c('互換部品に差し替え',-5,9,2)),
 event('誰も知らない締め処理',0,'作った人の名字だけは覚えてるんだけど。',
 c('当時の担当に相談',6,-8,-3,'','maintain'),c('挙動をテストに残す',-10,2,-1,'test'),c('現状を仕様として納品',-4,20,3)),
 event('深夜のアラート',2,'朝市のレジが動かない。あと三時間だ。',
 c('手元で急いで直す',-9,22,2),c('切り戻して朝に備える',9,0,2),c('再発経路を断つ',-13,6,-9))
 ],
 chance:[
 event('机の奥の設計図',1,'初版の頃はこの紙一枚に収まってたよ。',
 c('依存を三つに分ける',-8,-3,-7,'split'),c('使っていない処理を消す',-3,4,-11),c('仕様調査を有料で受ける',-9,26,1)),
 event('新基盤の体験会',0,'参加費は出す。ただ、今週の売上も欲しい。',
 c('アオバへ試験移行',-8,-8,-2,'modern'),c('知見を講習で売る',-6,24),c('古い設定を整理',5,0,-7)),
 event('AIが書いた千行',1,'一秒でできた。読むのに何日かかるかな。',
 c('補完だけ導入',0,2,1,'ai'),c('型で入力を縛る',-7,0,-2,'type'),c('検証つきで販売',-12,31,2)),
 event('一時間かかるリリース',1,'最後の確認ボタン、押す順番があるんだ。',
 c('操作を自動化',-5,0,-2,'ci'),c('手順を減らして帰る',8,0,-3),c('出張導入を受ける',-9,27,2)),
 event('請求書の見本が百枚',2,'一枚も変わってないって、証明できる？',
 c('画像比較を仕込む',-5,0,-2,'test'),c('印刷処理を一本化',-7,13,-9),c('有料の確認会を開く',-6,25,1))
 ],
 rest:[
 event('静かな金曜日',3,'午後の予定が白い。白いぞ……！',
 c('有給を半日使う',23,0),c('趣味で古い分岐を消す',8,0,-9),c('小さな改修で稼ぐ',-4,24,1,'','patch')),
 event('代休の期限',0,'倒れられるほうが困る。今日はもう帰りな。',
 c('二度寝する',26,-2),c('交代制を提案',10,-3,0,'sleep'),c('引継ぎだけ済ませる',12,3,-3)),
 event('定時のチャイム',3,'帰れる。でも、あの関数、二行にできる。',
 c('電源を落とす',22,1),c('二行にする',5,3,-11),c('小さな相談を受ける',3,19,0,'','maintain'))
 ]
}
