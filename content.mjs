export const debts={
 spaghetti:{name:'スパゲッティコード',icon:'絡',description:'正攻法で開発する選択肢が使えなくなる。',shop:'絡み合った処理を分割',price:19},
 duplicate:{name:'重複コード',icon:'複',description:'リファクタリングや手戻りでHPダメージ＋5。',shop:'共通部品の整備を外注',price:18},
 untested:{name:'テスト不在',icon:'試',description:'開発や応急処置のあと、次の通常週が手戻り対応になる。',shop:'回帰テストの導入',price:22},
 manual:{name:'手動デプロイ',icon:'手',description:'納品を進めるとHPダメージ＋5。OS更新時に印刷障害が連鎖する。',shop:'デプロイ手順を自動化',price:17},
 key:{name:'属人化',icon:'鍵',description:'保守を任せられない。本番アクセスの根本修正もできず、定年時に障害が連鎖する。',shop:'引き継ぎを有償支援',price:18},
 hardcode:{name:'ハードコード',icon:'固',description:'仕様変更やその場しのぎの回避策でHPダメージ＋5。',shop:'設定の外出しを委託',price:15},
 undocumented:{name:'仕様書不在',icon:'紙',description:'調査・手戻りの費用＋5万円。障害の根本修正は＋1時間。',shop:'仕様の棚卸しを依頼',price:17},
 legacy:{name:'旧基盤依存',icon:'旧',description:'保守費用＋4万円。最終章の重大障害を根本修正できない。',shop:'新基盤アオバへ移行',price:30},
 local:{name:'環境の不一致',icon:'境',description:'本番環境の修正でHPダメージ＋4。OS更新時の印刷ドライバ修正に＋2時間。',shop:'本番と開発の環境を揃える',price:15},
 blind:{name:'監視の死角',icon:'盲',description:'障害調査の費用＋3万円。再試行・締め処理の根本修正に＋2時間。',shop:'監視と通知を整備',price:16},
 dependency:{name:'延命した依存関係',icon:'鎖',description:'保守で費用＋4万円。最終章で古い帳票形式が連鎖する。',shop:'依存ライブラリを更新',price:18}
}
export const startingDebts=['spaghetti','duplicate','untested','manual','key','hardcode','undocumented','legacy']
export const crew=[
 {name:'金田',role:'社長・60歳',line:'現金が一番や。二番は、現金を稼いでくれる社員や！'},
 {name:'腐佐田',role:'プログラマ・50歳',line:'金田さんとは二十年だ。動く所は触らない。増やすだけ。'},
 {name:'飯田',role:'プログラマ・30歳',line:'入社初日。僕の前任者、変数名が全部ローマ字一文字だ。'}
]
export const bosses=[
 {title:'OS大型更新',who:1,text:'うちの伝票だけ、印刷すると真っ白になるんだ。',monster:0},
 {title:'保守担当の定年',who:1,text:'定年の人から鍵を預かった。で、どのサーバーの鍵だ？',monster:1},
 {title:'旧基盤クルミの廃止',who:2,text:'明朝一番の請求書、いつも通り出せるよね？',monster:3}
]
export const incidents=[
 {hours:7,chain:{source:0,after:3,debt:'manual',issue:{name:'印刷待ちで受付が詰まる',time:2,patch:'blind',loss:{hp:8,money:8}}},issues:[
   {name:'印刷ドライバが停止',time:3,patch:'local',slow:'local',loss:{money:19}},
   {name:'再試行が止まらない',time:2,patch:'blind',slow:'blind',loss:{hp:18}},
   {name:'互換分岐が増殖',time:2,patch:'duplicate',loss:{hp:8,gain:'duplicate'}},
   {name:'支店の印刷受付が停止',time:2,patch:'manual',loss:{sales:5}}
 ]},
 {hours:8,chain:{source:1,after:3,debt:'key',issue:{name:'翌月分まで締め処理が停止',time:2,patch:'blind',loss:{money:12,gain:'undocumented'}}},issues:[
   {name:'本番サーバーに入れない',time:2,patch:'key',block:'key',loss:{hp:24}},
   {name:'締め処理の手順が不明',time:2,patch:'undocumented',slow:'blind',loss:{gain:'undocumented',money:10}},
   {name:'保守窓口が引き継がれていない',time:2,patch:'key',loss:{money:24}},
   {name:'月次請求の担当者が不在',time:3,patch:'duplicate',loss:{sales:6}}
 ]},
 {hours:9,chain:{source:2,after:4,debt:'dependency',issue:{name:'旧形式が新しい帳票にも混ざる',time:2,patch:'hardcode',loss:{money:16,gain:'duplicate'}}},issues:[
   {name:'旧ランタイムが起動しない',time:4,critical:true,block:'legacy',loss:{hp:36}},
   {name:'移行先で請求額がずれる',time:3,patch:'hardcode',loss:{hp:24,money:34}},
   {name:'旧形式のデータが残る',time:2,patch:'dependency',loss:{gain:'dependency',money:9}},
   {name:'支店との連携が切断',time:2,patch:'local',loss:{hp:22,money:26}}
 ]}
]
export const chapters=['日常の開発と保守','ふくらむ製品','旧基盤からの脱出']
function c(label,hp,money,type='maintain',change={}){
 return {label,hp,money,type,...change}
}
function event(title,who,text,...choices){const delivery=['全国チェーンの大口案件','新製品の実演','倉庫の夜間バッチ','月末の駆け込み発注'].includes(title)
 const specification=['金曜夕方の仕様変更','一社だけの特別版','帳票の多言語化'].includes(title)
 const production=['本番だけで起きる障害','深夜のアラート','倉庫の夜間バッチ'].includes(title)
 return {title,who,text,choices:choices.map(c=>({...c,delivery,specification,production}))}}
export const pools={
 sales:[
 event('全国チェーンの大口案件',2,'前金で全店分や！ 腐佐田なら週末までに出すぞ。',
 c('徹夜で全店に展開',-17,43,'develop'),c('腐佐田に倣って複製',-5,35,'patch',{gain:'duplicate'}),c('店舗差を部品にする',-7,5,'refactor',{remove:'duplicate'})),
 event('金曜夕方の仕様変更',0,'端数の扱いだけだよ。小数点の向こうの話。',
 c('例外を一行足す',-3,31,'patch',{gain:'hardcode'}),c('過去の請求も検算',-13,34,'refactor',{remove:'untested'}),c('丸め方を仕様書に',-4,7,'refactor',{remove:'undocumented'})),
 event('新製品の実演',0,'来期の給料がかかってる。見本だけでも。',
 c('動く範囲で有料実演',-8,25,'develop'),c('既存製品に画面をかぶせる',-4,40,'patch',{gain:'duplicate'}),c('自動配信を先に作る',-5,3,'refactor',{remove:'manual'})),
 event('一社だけの特別版',2,'その一社が、最初のお客さんなんだ。',
 c('有料オプションにする',-12,38,'develop'),c('契約内で引き受ける',4,14,'patch',{gain:'untested'}),c('拡張口を切り出す',-9,10,'refactor',{remove:'spaghetti'})),
 event('倉庫の夜間バッチ',1,'触らないでね。午前二時にだけ通る分岐なんだ。',
 c('サーバーを借りて間に合わせる',1,19,'patch',{gain:'dependency'}),c('一晩付き添う',-16,42,'develop'),c('旧マクロを借りる',-3,22,'patch',{gain:'key'})),
 event('他社からの乗り換え',2,'十年分の履歴も一緒に引っ越したいって。',
 c('移行ツールを売る',-14,41,'refactor',{remove:'dependency'}),c('手作業は外に頼む',5,11,'maintain'),c('一括変換で押し切る',-5,32,'patch',{gain:'hardcode'})),
 event('月末の駆け込み発注',0,'今日中なら現金でくれるんや。現金やぞ、飯田！',
 c('先に保守契約を結ぶ',-4,8,'refactor',{remove:'key'}),c('一人で仕上げる',-15,44,'develop'),c('既存画面を流用',-3,29,'patch',{gain:'duplicate'})),
 event('帳票の多言語化',2,'海外支店で使えるなら契約が倍になるよ。',
 c('翻訳を外注する',3,16,'maintain'),c('文言を直書き',-4,38,'patch',{gain:'hardcode'}),c('全画面を辞書化',-14,31,'refactor',{remove:'hardcode'}))
 ],
 trouble:[
 event('本番だけで起きる障害',1,'僕の環境だと、何度やっても動くんだよ。',
 c('再起動して様子を見る',-4,10,'patch',{gain:'blind'}),c('同じ環境を作る',-10,-3,'refactor',{remove:'local'}),c('保守会社に任せて眠る',13,-11,'rest')),
 event('二重請求の疑い',0,'腐佐田の二度刷り機能、入金まで二度になっとらんか？',
 c('全件を目で追う',-15,14,'investigate',{remove:'undocumented'}),c('ログを集約する',-7,-3,'refactor',{remove:'blind'}),c('返金窓口を外注',8,-9,'maintain')),
 event('コピペの増殖',1,'八画面に貼っといたよ。飯田君、九枚目は任せた。',
 c('腐佐田の八分岐を統合',-12,18,'refactor',{remove:'duplicate'}),c('差分を一緒に読む',-5,2,'refactor',{remove:'dependency'}),c('検索置換で定時退社',8,10,'patch',{gain:'duplicate'})),
 event('依存ライブラリの警告',1,'更新すると、隣の部品が動かなくなるよ。',
 c('保守延長を購入',10,-9,'patch',{gain:'dependency'}),c('依存ごと外す',-14,4,'refactor',{remove:'dependency'}),c('互換部品に差し替え',-5,9,'patch',{gain:'hardcode'})),
 event('誰も知らない締め処理',0,'作った人の名字だけは覚えてるんだけど。',
 c('当時の担当に相談',6,-8,'refactor',{remove:'key'}),c('挙動をテストに残す',-10,2,'refactor',{remove:'untested'}),c('現状を仕様として納品',-4,20,'patch',{gain:'blind'})),
 event('深夜のアラート',2,'朝市のレジが動かない。あと三時間だ。',
 c('手元で急いで直す',-9,22,'patch',{gain:'untested'}),c('切り戻して朝に備える',9,0,'patch',{gain:'blind'}),c('再発経路を断つ',-13,6,'refactor',{remove:'untested'}))
 ],
 chance:[
 event('机の奥の設計図',1,'初版の頃はこの紙一枚に収まってたよ。',
 c('依存を三つに分ける',-8,-3,'refactor',{remove:'spaghetti'}),c('使っていない処理を消す',-3,4,'refactor',{remove:'spaghetti'}),c('仕様調査を有料で受ける',-9,26,'investigate')),
 event('新基盤の体験会',0,'参加費は出す。ただ、今週の売上も欲しい。',
 c('アオバへ試験移行',-8,-8,'refactor',{remove:'legacy'}),c('知見を講習で売る',-6,24,'develop'),c('古い設定を整理',5,0,'refactor',{remove:'hardcode'})),
 event('AIが書いた千行',1,'一秒でできた。読むのに何日かかるかな。',
 c('補完だけ導入',0,2,'patch',{gain:'duplicate'}),c('型で入力を縛る',-7,0,'refactor',{remove:'hardcode'}),c('検証つきで販売',-12,31,'patch',{gain:'untested'})),
 event('一時間かかるリリース',1,'最後の確認ボタン、押す順番があるんだ。',
 c('操作を自動化',-5,0,'refactor',{remove:'manual'}),c('手順を減らして帰る',8,0,'refactor',{remove:'key'}),c('出張導入を受ける',-9,27,'patch',{gain:'untested'})),
 event('請求書の見本が百枚',2,'一枚も変わってないって、証明できる？',
 c('画像比較を仕込む',-5,0,'refactor',{remove:'untested'}),c('印刷処理を一本化',-7,13,'refactor',{remove:'duplicate'}),c('有料の確認会を開く',-6,25,'patch',{gain:'untested'}))
 ],
 rest:[
 event('静かな金曜日',3,'午後の予定が白い。白いぞ……！',
 c('有給を半日使う',23,0,'rest'),c('趣味で古い分岐を消す',8,0,'refactor',{remove:'duplicate'}),c('小さな改修で稼ぐ',-4,24,'patch',{gain:'untested'})),
 event('代休の期限',0,'倒れられるほうが困る。今日はもう帰りな。',
 c('二度寝する',26,-2,'rest'),c('交代制を提案',10,-3,'refactor',{remove:'key'}),c('引継ぎだけ済ませる',12,3,'refactor',{remove:'key'})),
 event('定時のチャイム',3,'帰れる。でも、あの関数、二行にできる。',
 c('電源を落とす',22,1,'rest'),c('二行にする',5,3,'refactor',{remove:'spaghetti'}),c('小さな相談を受ける',3,19,'maintain'))
 ]
}
