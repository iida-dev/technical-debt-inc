export const debts={
 spaghetti:{name:'スパゲッティコード',description:'正攻法で開発する選択肢が使えなくなる。',shop:'絡み合った処理を分割',price:19},
 duplicate:{name:'重複コード',description:'リファクタリングや手戻りでHPダメージ＋5。',shop:'共通部品の整備を外注',price:18},
 untested:{name:'テスト不在',description:'開発や応急処置のあと、次の通常週が手戻り対応になる。',shop:'回帰テストの導入',price:22},
 manual:{name:'手動デプロイ',description:'納品を進めるとHPダメージ＋5。手順を減らさないと大型改修の納品が難航する。',shop:'デプロイ手順を自動化',price:17},
 key:{name:'属人化',description:'保守を任せられない。定年時に請求処理の引き継ぎが難航する。',shop:'引き継ぎを有償支援',price:18},
 hardcode:{name:'ハードコード',description:'仕様変更やその場しのぎの回避策でHPダメージ＋5。',shop:'設定の外出しを委託',price:15},
 undocumented:{name:'仕様書不在',description:'調査・手戻りの費用＋5万円。属人化もあると手戻りの費用がさらに増える。',shop:'仕様の棚卸しを依頼',price:17},
 legacy:{name:'旧基盤依存',description:'保守費用＋4万円。最終章で基盤のサポートが切れると請求が止まる。',shop:'新基盤アオバへ移行',price:30},
 local:{name:'環境の不一致',description:'本番環境の修正でHPダメージ＋4。手動デプロイもあると再試行でさらにダメージ。',shop:'本番と開発の環境を揃える',price:15},
 blind:{name:'監視の死角',description:'障害調査の費用＋3万円。テスト不在もあると手戻りが長引く。',shop:'監視と通知を整備',price:16},
 dependency:{name:'延命した依存関係',description:'保守で費用＋4万円。応急対応の契約が来期にも残る。',shop:'依存ライブラリを更新',price:18}
}
export const startingDebts=['spaghetti','duplicate','untested','manual','key','hardcode','undocumented','legacy']
export const crew=[
 {name:'金田',role:'社長・60歳',line:'現金が一番や。二番は、現金を稼いでくれる社員や！'},
 {name:'腐佐田',role:'プログラマ・50歳',line:'この請求ソフトで何度も会社を救ってきた。今は、僕しか知らない仕事が多すぎるね。'},
 {name:'飯田',role:'プログラマ・30歳',line:'入社初日。僕の前任者、変数名が全部ローマ字一文字だ。'}
]
export const chapters=['既存製品の保守','無謀な事業拡大','事業の存続']
export const forecasts=[
 ['大口顧客の大型改修','7週目に納品。重複コード・ハードコードが要件対応を、手動デプロイが納品を難しくする。'],
 ['新製品の開発命令','新製品の試作と発売。スパゲッティコード・重複コード・テスト不在を先に片づけると、使い回せる範囲を見極められる。'],
 ['旧基盤のEOLと腐佐田の定年','6週目に引き継ぎ、7週目に旧基盤のサポート終了。属人化と旧基盤依存を先に除去すると、それぞれの危機が起きない。']
]
export const crises=[
 [
  {requires:['duplicate','hardcode'],problem:event('全店分の仕様差が発覚',1,'今までは一店舗ずつ直してきた。今回は、一度に全部だ。大事な取引先なんだ。',
   c('店舗差を共通処理にまとめる',-12,23,'refactor',{remove:'duplicate'}),
   c('例外を追加して納期を守る',-4,33,'patch',{gain:'hardcode',specification:true}),
   c('改修範囲を絞って再契約',-2,17,'rest')),
   clear:event('改修範囲がすぐに決まる',1,'設定を変えるだけで済むね。ほかのお客さんには影響しない。',
   c('全店の改修を受注する',-5,36),c('担当者と確認する',6,21,'rest'),c('次の保守に備える',12,14,'rest'))},
  {requires:['manual'],problem:event('夜通しの手動納品',0,'全店の端末が朝に動かんと、先方は営業できへん。今夜中や。',
   c('配布手順を自動化する',-12,22,'refactor',{remove:'manual'}),
   c('手作業で一斉に配布',-7,38,'patch',{gain:'local',delivery:true}),
   c('地域ごとに納品を分ける',-2,16,'rest')),
   clear:event('大型改修、定時に納品',0,'もう配布が終わったんか。ほな、請求書だけ出しとくわ。',
   c('検収を済ませる',-3,39),c('操作説明も引き受ける',-5,45),c('あとの時間は休む',15,28,'rest'))}
 ],
 [
  {requires:['spaghetti','duplicate'],problem:event('コピーすれば一週間',1,'昔、それで給料を出せた月があった。でも今度は、何を引き継ぐか決めよう。',
   c('共通部分を切り出して試作',-13,25,'refactor',{remove:'spaghetti'}),
   c('既存製品ごとコピーする',-4,41,'patch',{gain:'duplicate'}),
   c('既存契約の保守を優先',4,19,'rest')),
   clear:event('新製品の範囲を合意',0,'全部のせは後でええ。今ある部品で出せるところからやろか。',
   c('小さな有償版を出す',-4,37),c('既存顧客の保守を続ける',4,25),c('次の週に余力を残す',11,17,'rest'))},
  {requires:['untested','duplicate'],problem:event('新旧製品で同じ不具合',2,'片方を直すと、もう片方にも同じ修正がいる。今週どこまで直せる？',
   c('両製品の検証をそろえる',-11,24,'refactor',{remove:'untested'}),
   c('新製品だけ直して発売',-4,39,'patch',{gain:'duplicate'}),
   c('発売を絞って保守を続ける',3,20,'rest')),
   clear:event('初回出荷、問い合わせなし',1,'元の製品の修正が、新しい製品にも届いてる。これなら回せる。',
   c('予定どおり出荷する',-4,39),c('利用者に説明する',-2,28),c('来週に備えて退勤する',12,20,'rest'))}
 ],
 [
  {requires:['key'],problem:event('月次処理を知る人が一人',1,'もうすぐ退職する。でも、最後まで僕一人で締めるのは違うよね。一緒にやろう。',
   c('隣で締め処理を引き継ぐ',-9,16,'refactor',{remove:'key'}),
   c('当月だけ腐佐田に頼む',4,30,'patch',{gain:'key'}),
   c('引き継げる顧客だけ残す',0,18,'rest',{gain:'undocumented'})),
   clear:event('腐佐田の送別会',1,'僕が席にいなくても、みんなで締められる。じゃあ、安心して帰れるね。',
   c('全員で見送る',13,21,'rest'),c('二人で昔の話をする',9,26,'rest'),c('請求を済ませて乾杯する',5,32,'rest'))},
  {requires:['legacy'],problem:event('旧基盤のサポート終了',1,'明日からこの環境には頼れない。僕の最後の仕事は、切り替えを見届けることかな。',
   c('アオバへ切り替える',-15,19,'refactor',{remove:'legacy'}),
   c('割高な延命契約で稼働させる',-3,22,'contain',{gain:'legacy',future:true}),
   c('請求サービスの提供を止める',3,25,'rest',{shutdown:true})),
   clear:event('月初の請求はいつもどおり',2,'切り替えはもう終わっている。印刷の音がして、いつもの朝が来た。',
   c('請求書を送る',-2,30),c('入金を確認して帰る',7,25,'rest'),c('保守の当番を引き継ぐ',4,27,'rest'))}
 ]
]
function c(label,hp,money,type='maintain',change={}){
 return {label,hp,money,type,...change}
}
function event(title,who,text,...choices){const delivery=['全国チェーンの大口案件','新製品の実演','倉庫の夜間バッチ','月末の駆け込み発注'].includes(title)
 const specification=['金曜夕方の仕様変更','一社だけの特別版','帳票の多言語化'].includes(title)
 const production=['本番だけで起きる障害','深夜のアラート','倉庫の夜間バッチ'].includes(title)
 return {title,who,text,choices:choices.map(c=>({...c,delivery:c.delivery??delivery,specification:c.specification??specification,production:c.production??production}))}}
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
