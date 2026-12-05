// Minasan interface phrasebook. The first column is the source string used by
// the app; the remaining columns are English, Japanese and Simplified Chinese.
// Keeping the table flat makes it easy for translators to extend without
// touching application logic.
const RAW = `হোম|Home|ホーム|首页
প্রোফাইল|Profile|プロフィール|个人资料
আমার প্রোফাইল|My profile|マイプロフィール|我的资料
লগইন ও অ্যাকাউন্ট|Sign in & account|ログイン・アカウント|登录与账户
লগইন বা সাইন আপ|Sign in or sign up|ログイン・登録|登录或注册
আমার অ্যাকাউন্ট|My account|マイアカウント|我的账户
শেখো|Learn|学習|学习
অনুশীলন|Practice|練習|练习
লেসন|Lessons|レッスン|课程
শব্দ|Words|単語|单词
শব্দভান্ডার|Vocabulary|語彙|词汇
ব্যাকরণ|Grammar|文法|语法
কাঞ্জি|Kanji|漢字|汉字
কানা|Kana|かな|假名
কথোপকথন|Conversation|会話|会话
কুইজ|Quiz|クイズ|测验
মক টেস্ট|Mock test|模擬試験|模拟考试
ফ্ল্যাশকার্ড|Flashcards|単語カード|抽认卡
টেক্সটবুক|Textbook|教科書|课本
টেক্সটবুক ・ きょうかしょ|Textbook|教科書|课本
আরও|More|その他|更多
ক্যাটাগরি|Categories|カテゴリー|分类
মেনু|Menu|メニュー|菜单
ভাষা|Language|言語|语言
ভাষা বদলাও|Change language|言語を変更|更改语言
ইংরেজি|English|英語|英语
জাপানি|Japanese|日本語|日语
চীনা|Chinese|中国語|中文
বাংলা|Bangla|ベンガル語|孟加拉语
গন্তব্য|Destination|目的地|目的地
তোমার গন্তব্য|Your destination|あなたの目的地|你的目的地
গন্তব্য বদলাও|Change destination|目的地を変更|更改目的地
নতুন গন্তব্য|New destination|新しい目的地|新目的地
চালু|On|オン|开启
বন্ধ|Off|オフ|关闭
অটো-রিডিং|Auto-read|自動読み上げ|自动朗读
অটো-রিডিং চালু|Auto-read on|自動読み上げオン|自动朗读已开启
অটো-রিডিং বন্ধ|Auto-read off|自動読み上げオフ|自动朗读已关闭
লাইট থিম|Light theme|ライトテーマ|浅色主题
ডার্ক থিম|Dark theme|ダークテーマ|深色主题
অফলাইন|Offline|オフライン|离线
অফলাইন মোড|Offline mode|オフラインモード|离线模式
অ্যাপ ইনস্টল করো|Install app|アプリをインストール|安装应用
সব কনটেন্ট অফলাইনেও পাওয়া যাবে|Everything works offline|すべてオフラインで利用できます|所有内容均可离线使用
অফলাইন—সংরক্ষিত কনটেন্ট চলছে|Offline — using saved content|オフライン — 保存済みコンテンツを使用中|离线 — 正在使用已保存内容
মূল কনটেন্টে যাও|Skip to main content|メインコンテンツへ|跳到主要内容
পৃষ্ঠা লোড হচ্ছে…|Loading page…|ページを読み込み中…|正在加载页面…
মেনু বন্ধ করুন|Close menu|メニューを閉じる|关闭菜单
ক্যাটাগরি মেনু খুলুন|Open category menu|カテゴリーメニューを開く|打开分类菜单
অডিও প্লেয়ার|Audio player|オーディオプレーヤー|音频播放器
আগের|Previous|前へ|上一个
পরের|Next|次の|下一个
চালিয়ে যাও|Resume|再開|继续
থামাও|Pause|一時停止|暂停
প্লেব্যাক গতি|Playback speed|再生速度|播放速度
প্লেয়ার বন্ধ|Close player|プレーヤーを閉じる|关闭播放器
শেখো ・ まなぶ|Learn|学習|学习
অনুশীলন ・ れんしゅう|Practice|練習|练习
ডেভেলপার|Developer|開発者|开发者
মতামত ও যোগাযোগের জন্য Facebook-এ যুক্ত হও।|Connect on Facebook for feedback and contact.|ご意見・お問い合わせはFacebookで。|欢迎通过 Facebook 反馈与联系。
・ সর্বস্বত্ব সংরক্ষিত|All rights reserved|無断転載を禁じます|版权所有
ফুটার শেখার লিংক|Footer learning links|フッターの学習リンク|页脚学习链接
ফুটার অনুশীলনের লিংক|Footer practice links|フッターの練習リンク|页脚练习链接
N5 শব্দ|N5 words|N5単語|N5 单词
N4 শব্দ|N4 words|N4単語|N4 单词
হিরাগানা・কাতাকানা|Hiragana & Katakana|ひらがな・カタカナ|平假名・片假名
জাপানি শেখো সহজে|Learn Japanese easily|日本語を簡単に学ぼう|轻松学习日语
আজকের পড়া শুরু করো|Start today's lesson|今日の学習を始める|开始今天的课程
শেখা চালিয়ে যাও|Continue learning|学習を続ける|继续学习
আজকের শেখার অবস্থা|Today's progress|今日の学習状況|今日学习进度
মোট শব্দ|Total words|総単語数|总单词数
টি লেসন|lessons|レッスン|课程
টি শব্দ|words|単語|单词
লেসন সম্পন্ন|Lessons completed|完了したレッスン|已完成课程
আয়ত্ত করা শব্দ|Words mastered|習得した単語|已掌握单词
কাঞ্জি শেখা|Kanji learned|学習した漢字|已学汉字
তোমার লেভেল বাছো|Choose your level|レベルを選択|选择你的级别
একটি লেভেল দিয়ে শুরু করো|Start with one level|1つのレベルから始めましょう|先选择一个级别
{} শব্দ দিয়ে শুরু করো|Start with {} words|{}単語から始める|从 {} 单词开始
{} লেসন অগ্রগতি|{} lesson progress|{}レッスンの進捗|{} 课程进度
নির্বাচিত লেভেল|Selected level|選択中のレベル|已选级别
যা দিয়ে আজ পড়বে|What to study today|今日の学習メニュー|今天学习内容
শেখার ধারা বজায় রাখতে সরাসরি প্রয়োজনীয় অংশে যাও।|Jump straight to the section you need.|必要な学習セクションへ 바로 이동しましょう。|直接进入今天需要的部分。
আজকের ছোট পড়ার পরিকল্পনা|A small study plan for today|今日の小さな学習計画|今日学习小计划
দ্রুত রিভিশন|Quick revision|クイック復習|快速复习
শুনে শুনে বলা|Listen and repeat|聞いて話す|听听说说
সময় ধরে কঠিন প্রস্তুতি|Timed exam preparation|時間制限のある試験対策|限时考试准备
ভিত্তি আরও শক্ত করো|Strengthen your foundation|基礎をさらに固める|夯实基础
একদম শুরু থেকে|From the very beginning|最初から|从零开始
হিরাগানা, সহজ শব্দ, ১২০টি কাঞ্জি ও দৈনন্দিন কথোপকথন।|Hiragana, simple words, 120 kanji and daily conversation.|ひらがな、基本単語、漢字120字、日常会話。|平假名、基础单词、120 个汉字和日常会话。
N5 পড়া শুরু করো|Start N5|N5を始める|开始 N5
N4 পড়া শুরু করো|Start N4|N4を始める|开始 N4
N5-এর পরে নতুন শব্দ, বাক্যের ধরন ও বাস্তব অনুশীলন।|New words, sentence patterns and practical practice after N5.|N5の後は新しい単語、文型、実践練習。|N5 之后学习新单词、句型和实践练习。
লেসন অনুযায়ী শব্দ|Words by lesson|レッスン別単語|按课单词
লেসন কুইজ|Lesson quiz|レッスンクイズ|课程测验
বইয়ের ক্রম ও বাক্য|Book order and sentences|本の順序と文|课本顺序与句子
সহজ বাংলা নোট|Easy Bangla notes|やさしいベンガル語ノート|简单孟加拉语笔记
লেখা ও stroke order|Writing and stroke order|書き方と筆順|书写与笔顺
লগইন ছাড়াই শেখা যাবে|Learn without signing in|ログインなしで学習できます|无需登录即可学习
শব্দ ও উচ্চারণ শোনো|Listen to words and pronunciation|単語と発音を聞く|听单词和发音
দিন|days|日|天
জাপানে তোমার গন্তব্য বাছো|Choose your destination in Japan|日本の目的地を選ぼう|选择你的日本目的地
যে prefecture-তে যেতে চাও সেটি চাপো। তোমার গন্তব্যের cine-ভিডিও দেখানোর পরই Minasan-এর পড়াশোনা শুরু হবে।|Choose the prefecture you want to visit. Minasan unlocks after its cinematic introduction.|行きたい都道府県を選んでください。紹介動画の後に学習が始まります。|选择你想去的都道府县。观看介绍视频后即可开始学习。
গন্তব্য নির্বাচন করো|Select destination|目的地を選択|选择目的地
{} গন্তব্য নির্বাচন করো|Select {} as your destination|{}を目的地に選択|选择 {} 作为目的地
তোমার জাপান যাত্রা|Your Japan journey|あなたの日本旅行|你的日本之旅
অন্য গDestinations বাছো|Choose another destination|別の目的地を選ぶ|选择其他目的地
অন্য গন্তব্য বাছো|Choose another destination|別の目的地を選ぶ|选择其他目的地
-এ স্বাগতম|Welcome to|へようこそ|欢迎来到
পরিচয় ভিডিও|Introduction video|紹介動画|介绍视频
পরিচয় ভিডিও দেখো|Watch the introduction|紹介動画を見る|观看介绍视频
ভিডিও শেষ হলেই মূল অ্যাপ আনলক হবে।|The app unlocks when the video ends.|動画が終わるとアプリが解除されます。|视频结束后即可解锁应用。
ভিডিও|Video|動画|视频
Minasan শুরু|Start Minasan|Minasanを始める|开始 Minasan
প্রথমবার শুধু একটি গন্তব্য বেছে নিতে হবে|You can change your destination later.|目的地は後で変更できます。|之后可以更改目的地。
এখনো কোনো গন্তব্য যুক্ত করা হয়নি|No destinations have been added yet|目的地がまだ追加されていません|尚未添加目的地
অ্যাডমিন প্যানেল থেকে prefecture ও ভিডিও যোগ করার পর এখানে দেখা যাবে।|Add prefectures and videos from the admin panel to show them here.|管理画面で都道府県と動画を追加するとここに表示されます。|在管理面板添加都道府县和视频后会显示在这里。
অ্যানিমেটেড ইন্ট্রো|Animated intro|アニメーション紹介|动画介绍
অ্যাপে প্রবেশ করো|Enter app|アプリへ進む|进入应用
এই গন্তব্যের ভিডিও এখনো যুক্ত হয়নি|No video has been configured for this destination|この目的地にはまだ動画がありません|此目的地尚未配置视频
ভিডিওটি লোড করা যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করো।|The video could not load. Check your connection and try again.|動画を読み込めませんでした。接続を確認して再試行してください。|视频加载失败。请检查网络后重试。
আবার চেষ্টা|Try again|再試行|重试
ভিডিও চালু হচ্ছে না|Video is not playing|動画を再生できません|视频无法播放
ভিডিও শেষ না হওয়া পর্যন্ত অ্যাপ লক থাকবে।|The app stays locked until the video ends.|動画終了までアプリはロックされます。|视频结束前应用保持锁定。
ভিডিও শেষ হলেই Minasan খুলে যাবে|Minasan opens as soon as the video ends|動画が終わるとMinasanが開きます|视频结束后 Minasan 将打开
সমস্যা হচ্ছে?|Having trouble?|問題がありますか？|遇到问题？
Player-এ সমস্যা হলে সংযোগ/ভিডিও URL যাচাই করো। ভিডিও শেষ হলেই অ্যাপ খুলবে।|Check the connection and video URL if the player fails. The app opens after the video.|プレーヤーに問題がある場合は接続と動画URLを確認してください。|如果播放器有问题，请检查网络和视频链接。
কথোপকথনের বই|Conversation book|会話の本|会话书
এই かいわ শোনো|Listen to this conversation|この会話を聞く|听这段会话
আগের かいわ|Previous conversation|前の会話|上一段会话
পরের かいわ|Next conversation|次の会話|下一段会话
পুরো বই|Whole book|本全体|整本书
আবার শোনো|Listen again|もう一度聞く|再听一次
শোনো|Listen|聞く|听
বাংলা অর্থ দেখাও|Show Bangla meaning|ベンガル語の意味を表示|显示孟加拉语意思
অডিওতে বাংলা অর্থ|Bangla meaning in audio|音声でベンガル語の意味|音频中的孟加拉语意思
চালু আছে|Enabled|有効|已启用
বন্ধ আছে|Disabled|無効|已关闭
Shadowing অনুশীলন|Shadowing practice|シャドーイング練習|跟读练习
লেসন বাছো|Choose a lesson|レッスンを選択|选择课程
কথোপকথন নেই|No conversations|会話がありません|没有会话
এই লেভেলে কোনো কথোপকথন নেই। অ্যাডমিন প্যানেল থেকে লেসন যোগ করো।|No conversations at this level. Add lessons from the admin panel.|このレベルには会話がありません。管理画面でレッスンを追加してください。|此级别暂无会话。请从管理面板添加课程。
সব শব্দ|All words|すべての単語|所有单词
সব শোনো|Play all|すべて再生|播放全部
এই লেসনের শব্দ খুঁজুন|Search this lesson|このレッスンを検索|搜索本课
এই লেসনের শব্দ, かな, Romaji বা বাংলা অর্থ…|Search words, kana, romaji or Bangla meaning…|単語、かな、ローマ字、ベンガル語の意味を検索…|搜索单词、假名、罗马字或孟加拉语意思…
কিছু পাওয়া যায়নি|Nothing found|見つかりません|未找到内容
আরও শব্দ দেখো|Show more words|単語をもっと見る|显示更多单词
সব দেখাও|Show all|すべて表示|显示全部
সব লেসন|All lessons|すべてのレッスン|所有课程
প্রিয়|Favorites|お気に入り|收藏
প্রিয়তে যোগ করো|Add to favorites|お気に入りに追加|加入收藏
প্রিয় থেকে সরাও|Remove from favorites|お気に入りから削除|取消收藏
শব্দ, Romaji বা বাংলা অর্থ লেখো…|Type a word, romaji or Bangla meaning…|単語、ローマ字、ベンガル語の意味を入力…|输入单词、罗马字或孟加拉语意思…
শব্দভান্ডারে খোঁজো|Search vocabulary|語彙を検索|搜索词汇
সব শব্দভান্ডার|Full vocabulary|すべての語彙|全部词汇
মোট {}টি শব্দ|{} words in total|合計{}単語|共 {} 个单词
টি শব্দ দেখানো হচ্ছে|words shown|単語を表示中|个单词正在显示
আগের লেসন|Previous lesson|前のレッスン|上一课
পরের লেসন|Next lesson|次のレッスン|下一课
লেসন বাছো ・ かをえらぼう|Choose a lesson|レッスンを選択|选择课程
かな → Romaji → বাংলা|Kana → Romaji → Bangla|かな → ローマ字 → ベンガル語|假名 → 罗马字 → 孟加拉语
এই লেসনের れんしゅう (Quiz) দিয়ে নিজেকে যাচাই করো। ৮০%+ পেলে পরের লেসনে যাও।|Test yourself with this lesson's quiz. Score 80%+ to move on.|このレッスンのクイズで確認し、80%以上で次へ進みましょう。|用本课测验检验自己，达到 80% 以上后进入下一课。
পুরো পাতা অটো-রিডিং|Read the whole page|ページ全体を自動読み上げ|自动朗读整页
বইয়ের অংশ|Book sections|本のセクション|课本部分
বাক্যের ধরন|Sentence patterns|文型|句型
উদাহরণ|Examples|例文|例句
 кайワ|Conversation|会話|会话
কথোপকথনের বইয়ে শোনো|Listen in the conversation book|会話の本で聞く|在会话书中听
তাকে|Reading|読み|阅读
অক্ষর বাছো|Choose a character|文字を選択|选择字符
হিরাগানা|Hiragana|ひらがな|平假名
কাতাকানা|Katakana|カタカナ|片假名
Stroke order দেখো|View stroke order|筆順を見る|查看笔顺
ধাপে ধাপে লেখার প্রক্রিয়া|Step-by-step writing|書き順ステップ|分步书写
নিজে লেখো|Write it yourself|自分で書く|自己书写
গাইড দেখে লেখো|Trace the guide|ガイドをなぞる|描红练习
গাইড দেখাও|Show guide|ガイドを表示|显示引导
গাইড লুকাও|Hide guide|ガイドを隠す|隐藏引导
মিল দেখো|Check accuracy|一致度を確認|检查准确度
লেখার মিল|Writing accuracy|书写の一致度|书写准确度
আকৃতি ঢাকা|Shape coverage|形状のカバー率|形状覆盖率
দাগের নির্ভুলতা|Stroke accuracy|線の正確さ|笔画准确度
মুছো|Clear|消去|清除
আঙুল বা মাউস দিয়ে ঘরের ভিতরে লেখো|Draw inside the box with your finger or mouse|指またはマウスで枠内に書く|用手指或鼠标在框内书写
লেখা শেষে reference-এর সঙ্গে আকৃতির মিল দেখো|Compare your shape with the reference when finished.|書き終わったら見本と形を比較します。|写完后与参考形状比较。
হাতে লেখার জায়গা|Handwriting area|手書きエリア|手写区域
চমৎকার! আকৃতি খুব ভালো মিলেছে।|Excellent! The shape matches very well.|素晴らしい！形がよく一致しています。|太棒了！形状非常匹配。
ভালো হয়েছে—আরেকবার লিখলে আরও নিখুঁত হবে।|Good — write once more to make it even better.|よくできました。もう一度書くとさらに正確になります。|不错，再写一次会更准确。
গাইডের ওপর দিয়ে ধীরে আবার চেষ্টা করো।|Slowly trace over the guide and try again.|ガイドの上をゆっくりなぞってもう一度。|慢慢沿着引导再试一次。
কাঞ্জি খুঁজুন|Search kanji|漢字を検索|搜索汉字
কানজি খুঁজুন|Search kanji|漢字を検索|搜索汉字
{} কাঞ্জি|{} kanji|{}漢字|{} 汉字
{}-এর {}টি কাঞ্জি|{} kanji in {}|{}の漢字{}字|{} 的 {} 个汉字
{} উচ্চারণ ও অর্থ শোনো|Listen to the pronunciation and meaning of {}|{}の発音と意味を聞く|听 {} 的发音和意思
কাঞ্জির উচ্চারণ শোনো|Listen to the kanji reading|漢字の読みを聞く|听汉字读音
কুন/অন|Kun/On readings|訓読み・音読み|训读・音读
কুন-য়োমি|Kun reading|訓読み|训读
অন-য়োমি|On reading|音読み|音读
শব্দ ও উদাহরণ|Words and examples|単語と例|单词与例句
শেখা হয়েছে|Learned|学習済み|已学会
শিখে পরের কাঞ্জি|Learn and go to next|覚えて次へ|学会并进入下一个
একটি কাঞ্জি চাপলেই popup-এ লেখা, অনুশীলন ও উদাহরণ পাবেন।|Tap any kanji to open writing, practice and examples.|漢字をタップすると書き方、練習、例が開きます。|点击任意汉字即可打开书写、练习和例句。
কিছু পাওয়া যায়নি ・ みつかりません|Nothing found|見つかりません|未找到内容
কুইজ শুরু|Start quiz|クイズを始める|开始测验
আবার কুইজ দাও|Take the quiz again|もう一度クイズ|再测一次
নতুন র‍্যান্ডম কুইজ বানাও|Generate a new random quiz|新しいランダムクイズを作成|生成新的随机测验
লেসন-ভিত্তিক কুইজ|Lesson quiz|レッスン別クイズ|按课测验
প্রতিবার নতুন প্রশ্ন, নতুন ক্রম ও নতুন অপশন — একই কুইজ বারবার হবে না।|Fresh questions, order and options every time.|毎回問題・順序・選択肢が変わります。|每次都有新题目、新顺序和新选项。
{} র‍্যান্ডম কুইজ|{} random quiz|{}ランダムクイズ|{} 随机测验
{} কুইজ|{} quiz|{}クイズ|{} 测验
প্রশ্ন|Questions|問題|问题
টি প্রশ্ন|questions|問|题
সঠিক|Correct|正解|正确
ফলাফল|Result|結果|结果
ফলাফল দেখো|View result|結果を見る|查看结果
উত্তর দেখো|Show answers|答えを見る|显示答案
উত্তর লুকাও|Hide answers|答えを隠す|隐藏答案
শুধু ভুল|Only mistakes|間違いのみ|只看错题
সব|All|すべて|全部
তোমার উত্তর:|Your answer:|你的答案：|你的答案：
সঠিক উত্তর:|Correct answer:|正解：|正确答案：
তোমার ভুল উত্তর|Your wrong answer|あなたの不正解|你的错误答案
দেওয়া হয়নি|Not answered|未回答|未作答
উত্তর সংরক্ষিত হয়েছে।|Answer saved.|回答を保存しました。|答案已保存。
দারুণ করেছো!|Great job!|よくできました！|做得好！
আরেকটু অনুশীলন দরকার|A little more practice needed|もう少し練習が必要です|还需要多加练习
পাস করেছো|You passed|合格しました|你通过了
পাস মার্ক|Pass mark|合格点|及格分
স্কোর|Score|スコア|得分
% সঠিক|% correct|%正解|% 正确
মক টেস্ট শুরু|Start mock test|模擬試験を始める|开始模拟考试
কঠিন মোডের নিয়ম:|Hard mode rules:|ハードモードのルール：|困难模式规则：
কঠিন, JLPT-ধাঁচের মিশ্র প্রশ্ন — নির্ধারিত সময়ের মধ্যে শেষ করতে হবে।|Hard JLPT-style mixed questions must be completed within the time limit.|難しいJLPT形式の混合問題を制限時間内に終えます。|必须在规定时间内完成困难的 JLPT 风格综合题。
কাছাকাছি অপশন থেকে সঠিক উত্তর বাছতে হবে। উত্তর দেওয়ার পর সঙ্গে সঙ্গে সঠিক উত্তর দেখানো হবে না—জমা দেওয়ার পর ফলাফলের সঙ্গে উত্তর দেখা যাবে।|Choose the best answer from similar options. Correct answers appear with the result after submission.|似た選択肢から正解を選びます。回答後すぐには表示されず、提出後に結果と 함께 표시됩니다。|从相近选项中选出正确答案。提交后才会在结果中显示。
সময় শেষ = স্বয়ংক্রিয় জমা|Time up means automatic submission|時間終了で自動提出|时间到自动提交
প্রস্তুত?|Ready?|準備はいい？|准备好了吗？
প্রশ্নপত্রে ফিরে যাও|Back to question paper|問題用紙に戻る|返回试卷
নির্ধারিত সময়ে শেষ করা যায়নি|Time expired before completion|制限時間内に終了できませんでした|未能在规定时间内完成
সময় শেষ!|Time's up!|時間終了！|时间到！
সময় শেষ, উত্তর জমা হয়েছে|Time is up; your answers were submitted|時間終了、回答を提出しました|时间到，答案已提交
অবশিষ্ট সময় {} মিনিট {} সেকেন্ড|{} minutes {} seconds remaining|残り{}分{}秒|剩余 {} 分 {} 秒
আরেকবার চেষ্টা করো|Try again|もう一度|再试一次
নতুন প্রশ্নে আবার|New questions|新しい問題|新题目
কার্ড|Card|カード|卡片
কার্ড উল্টে বাংলা অর্থ দেখুন|Flip the card to see the Bangla meaning|カードをめくってベンガル語の意味を見る|翻卡查看孟加拉语意思
কার্ডে চাপ দিয়ে অর্থ দেখো, তারপর ‘পারি’ বা ‘আবার’ বেছে নাও।|Tap a card to reveal the meaning, then choose “Know” or “Again”.|カードをタップして意味を表示し、「知っている」か「もう一度」を選びます。|点击卡片显示意思，然后选择“会”或“再来”。
পারি|I know it|知っている|我会
আবার|Again|もう一度|再来
এলোমেলো|Shuffle|シャッフル|随机
ফ্ল্যাশকার্ড অগ্রগতি|Flashcard progress|単語カードの進捗|抽认卡进度
ফ্ল্যাশকার্ডের লেসন|Flashcard lessons|単語カードのレッスン|抽认卡课程
বর্তমান শব্দের উচ্চারণ|Pronounce the current word|現在の単語を発音|播放当前单词发音
েনাও|Build deck|デッキを作成|生成卡组
বানাও|Build deck|デッキを作成|生成卡组
ব্যাকরণ খুঁজুন|Search grammar|文法を検索|搜索语法
আরও ব্যাকরণ দেখো|Show more grammar|文法をもっと見る|显示更多语法
সহজ বাংলায় প্রতিটি ぶんけい, れいぶん ও উচ্চারণসহ|Every pattern and example in easy Bangla with pronunciation|すべての文型と例文をやさしいベンガル語と発音で|用简单孟加拉语和发音讲解每个句型与例句
এই লেসনটি নেই।|This lesson does not exist.|このレッスンはありません。|本课不存在。
সব লেসন|All lessons|すべてのレッスン|所有课程
শব্দে চাপ = উচ্চারণ|Tap a word to hear it|単語をタップして発音|点击单词听发音
☆ = প্রিয়|☆ means favorite|☆はお気に入り|☆ 表示收藏
কথা|Speak|話す|说
লাইন|Lines|行|行
শেষ হয়েছে|Completed|完了|已完成
পারফেক্ট!|Perfect!|パーフェクト！|完美！
এই লেসনের কুইজ আবার দাও|Retake this lesson's quiz|このレッスンのクイズをもう一度|重做本课测验
কানজি|Kanji|漢字|汉字
লেখার ধাপ|Writing step|書き順ステップ|书写步骤
আগের ধাপ|Previous step|前のステップ|上一步
পরের ধাপ|Next step|次のステップ|下一步
ধাপ|Step|ステップ|步骤
লাল stroke-টা আগে আঁকো, তারপর «পরের ধাপ» চাপো|Draw the red stroke first, then choose “Next step”|赤いstrokeを先に書き、「次へ」を押します。|先写红色笔画，再点击“下一步”。
stroke animation চালাও|Play stroke animation|筆順アニメーションを再生|播放笔顺动画
stroke animation থামাও|Pause stroke animation|筆順アニメーションを停止|暂停笔顺动画
{} লেখার ধাপ {} / {}|{} writing step {} of {}|{}の書き順 {} / {}|{} 书写步骤 {} / {}
অগ্রগতি|Progress|進捗|进度
ব্রেডক্রাম্ব|Breadcrumbs|パンくずリスト|面包屑导航
লেভেল|Level|レベル|级别
কানজি দেখানো / লুকানো|Show or hide kanji|漢字の表示・非表示|显示或隐藏汉字
দেখাও|Show|表示|显示
লুকাও|Hide|非表示|隐藏
প্রোফাইলের নাম|Profile name|プロフィール名|资料名称
তোমার নাম|Your name|あなたの名前|你的名字
নাম|Name|名前|名字
ইমেইল|Email|メール|邮箱
ছবি বদলাও|Change photo|写真を変更|更换照片
ছবি আপলোড|Upload photo|写真をアッโหลด|上传照片
ছবি সরাও|Remove photo|写真を削除|删除照片
নাম ও প্রোফাইল সংরক্ষণ|Save name and profile|名前とプロフィールを保存|保存姓名和资料
নাম সংরক্ষিত হয়েছে|Name saved|名前を保存しました|姓名已保存
ছবি সংরক্ষিত হয়েছে|Photo saved|写真を保存しました|照片已保存
ছবি আপলোড করা যায়নি|Could not upload photo|写真をアップロードできませんでした|照片上传失败
শুধু JPG, PNG বা WebP ছবি ব্যবহার করো|Use a JPG, PNG or WebP image|JPG、PNG、WebP画像を使用してください|请使用 JPG、PNG 或 WebP 图片
ছবির আকার 5 MB-এর কম হতে হবে|Image must be smaller than 5 MB|画像は5MB未満にしてください|图片必须小于 5 MB
লগইন করলে নাম, ছবি ও গন্তব্য ক্লাউডে sync হবে|Sign in to sync your name, photo and destination|ログインすると名前・写真・目的地が同期されます|登录后可同步姓名、照片和目的地
লগইন ছাড়া এই প্রোফাইল শুধু এই ডিভাইসে থাকবে|Without signing in, this profile stays on this device|ログインしない場合、プロフィールはこの端末のみに保存されます|未登录时，资料仅保存在此设备
তোমার শেখার প্রোফাইল|Your learning profile|あなたの学習プロフィール|你的学习档案
এক জায়গা থেকে নাম, ছবি, ভাষা ও গন্তব্য নিয়ন্ত্রণ করো|Manage your name, photo, language and destination in one place|名前・写真・言語・目的地をここで管理|在一处管理姓名、照片、语言和目的地
শেখার ভাষা|Learning language|学習言語|学习语言
ভাষা নির্বাচন করো|Choose language|言語を選択|选择语言
ভাষা সংরক্ষিত হয়েছে|Language saved|言語を保存しました|语言已保存
বর্তমান গন্তব্য|Current destination|現在の目的地|当前目的地
গন্তব্য পরিবর্তন করলে তার ভিডিও দেখানোর পর অ্যাপে ফিরবে|After changing destination, its video plays before you return to the app|目的地を変更すると紹介動画の後にアプリへ戻ります|更改目的地后，会先播放介绍视频再返回应用
গন্তব্য সংরক্ষিত হয়েছে|Destination saved|目的地を保存しました|目的地已保存
নতুন গন্তব্যের ভিডিও দেখতে হোম-এ যাও|Go home to watch the new destination video|新しい目的地の動画はホームで再生されます|前往首页观看新目的地视频
Account|Account|アカウント|账户
সাইন ইন|Sign in|サインイン|登录
সাইন আউট|Sign out|サインアウト|退出
লগইন|Sign in|ログイン|登录
লগআউট|Sign out|ログアウト|退出
লগইন করা আছে|Signed in|ログイン中|已登录
Google দিয়ে সাইন আপ / লগইন|Continue with Google|Googleで続ける|使用 Google 继续
অথবা ইমেইল|Or email|またはメール|或使用邮箱
ইমেইল ঠিকানা|Email address|メールアドレス|邮箱地址
ইমেইলে লগইন লিংক পাঠানো হয়েছে। ইনবক্স দেখো।|A sign-in link has been sent. Check your inbox.|ログインリンクを送信しました。受信箱を確認してください。|登录链接已发送，请查看收件箱。
লগইন লিংক পাঠাও|Send sign-in link|ログインリンクを送信|发送登录链接
লগইন একদম ঐচ্ছিক|Sign-in is completely optional|ログインは任意です|登录完全可选
লগইন ছাড়াই পড়ি|Continue without signing in|ログインせずに学習|不登录继续学习
সাইন আপ না করলেও শব্দ, বই, কানা, কাঞ্জি, Auto-read ও কুইজ ব্যবহার করা যাবে। লগইন করলে প্রগ্রেস ক্লাউডে sync হয়।|Everything works without an account. Sign in to sync progress.|アカウントなしですべて利用できます。ログインすると進捗が同期されます。|无需账户即可使用所有功能。登录后同步进度。
Google-এর পাসওয়ার্ড Minasan কখনো দেখবে না।|Minasan never sees your Google password.|MinasanがGoogleのパスワードを見ることはありません。|Minasan 永远不会看到你的 Google 密码。
অপেক্ষা করো…|Please wait…|お待ちください…|请稍候…
পাঠানো হচ্ছে…|Sending…|送信中…|发送中…
لوড হচ্ছে…|Loading…|読み込み中…|加载中…
ইন্টারনেট সংযোগ যাচাই করে আবার চেষ্টা করো।|Check your internet connection and try again.|インターネット接続を確認して再試行してください。|请检查网络后重试。
অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করো।|Too many attempts. Please try again later.|試行回数が多すぎます。しばらくしてから再試行してください。|尝试次数过多，请稍后重试。
সিঙ্ক হয়েছে|Synced|同期済み|已同步
সিঙ্ক হচ্ছে…|Syncing…|同期中…|同步中…
সিঙ্ক সমস্যা|Sync problem|同期エラー|同步问题
লোকাল|Local|ローカル|本地
শিক্ষার্থী|Learner|学習者|学习者
ও|and|と|和
فাইলে|file|ファイル|文件
দাও এবং Supabase-এ Google provider চালু করো।|and enable the Google provider in Supabase.|とSupabaseでGoogleプロバイダーを有効にしてください。|并启用 Supabase 的 Google 提供商。
'.env'-এর URL ও anon key ঠিক করে আবার build করো। অ্যাপটি এখন লোকাল মোডে চলছে।|Fix the URL and anon key in '.env' and rebuild. The app is in local mode.|'.env'のURLとanon keyを修正して再ビルドしてください。現在はローカルモードです。|请修正 '.env' 中的 URL 和 anon key 并重新构建。应用目前处于本地模式。
⚠️ Supabase কনফিগারেশন ঠিক নেই:|⚠️ Supabase configuration is invalid:|⚠️ Supabase設定が正しくありません：|⚠️ Supabase 配置不正确：
🔒 Google-এর পাসওয়ার্ড Minasan কখনো দেখবে না। Supabase Authentication শুধু তোমার নাম, ইমেইল ও প্রোফাইল ছবি দেবে।|🔒 Minasan never sees your Google password. Supabase Authentication only shares your name, email and profile photo.|🔒 MinasanはGoogleパスワードを見ません。Supabase Authenticationは名前・メール・プロフィール写真のみを共有します。|🔒 Minasan 不会看到你的 Google 密码。Supabase 仅共享姓名、邮箱和头像。
'.env'|'.env'|'.env'|'.env'
Google দিয়ে সাইন আপ বা লগইন — আর লগইন ছাড়াই সব পড়া ও শেখা যাবে|Sign up or sign in with Google, or learn without an account|Googleで登録・ログイン、またはアカウントなしで学習|使用 Google 注册或登录，也可以不登录学习
Google লগইন শুরু করা যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করো।|Could not start Google sign-in. Please try again later.|Googleログインを開始できませんでした。しばらくしてから再試行してください。|无法开始 Google 登录。请稍后重试。
Google-এ নিয়ে যাওয়া হচ্ছে…|Taking you to Google…|Googleへ移動しています…|正在前往 Google…
Supabase এখনো কনফিগার করা হয়নি। প্রগ্রেস এই ডিভাইসেই সেভ হচ্ছে। ক্লাউড sync ও Google লগইন চালু করতে|Supabase is not configured yet. Progress stays on this device. To enable cloud sync and Google sign-in|Supabaseがまだ設定されていません。進捗はこの端末に保存されます。クラウド同期とGoogleログインを有効にするには|Supabase 尚未配置。进度仅保存在此设备。要启用云同步和 Google 登录
অ্যাকাউন্ট|Account|アカウント|账户
অ্যাকাউন্ট ・ ログイン|Account|アカウント|账户
ইমেইল ঠিকানাটি সঠিক নয়। আবার দেখে নাও।|That email address is invalid. Please check it.|メールアドレスが正しくありません。確認してください。|邮箱地址无效。请检查。
ইমেইল দাও — পাসওয়ার্ড ছাড়াই magic link পাঠাবো। লগইন করলে তোমার প্রগ্রেস database-এ সেভ হবে।|Enter your email and we will send a password-free magic link. Sign in to save progress in the cloud.|メールアドレスを入力するとログインリンクを送信します。ログインして進捗をクラウドに保存できます。|输入邮箱，我们会发送免密登录链接。登录后进度会保存到云端。
ফাইলে|in the file|ファイルに|在文件中
লগইন লিংক পাঠানো যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করো।|Could not send the sign-in link. Please try again later.|ログインリンクを送信できませんでした。しばらくしてから再試行してください。|无法发送登录链接。请稍后重试。
লোড হচ্ছে…|Loading…|読み込み中…|加载中…
ログアウト ・ লগআউট|Sign out|ログアウト|退出
ログインちゅう ・ লগইন করা আছে|Signed in|ログイン中|已登录
ローカルモード ・ লোকাল মোড|Local mode|ローカルモード|本地模式
Minna no Nihongo-র {} ・ {}টি かいわ|Minna no Nihongo {} · {} conversations|みんなの日本語 {} ・ 会話{}|大家的日语 {} · {} 段会话
এক かいわ শেষ হলে পরের かいわ নিজে থেকে শুরু হবে — পুরো বই পর্যন্ত।|The next conversation starts automatically and continues through the book.|会話が終わると次が自動再生され、本全体まで続きます。|一段会话结束后会自动播放下一段，直到整本书结束。
এখন শোনা যাচ্ছে|Now playing|再生中|正在播放
কথোপকথনের বইয়ের Auto-read শেষ 🎉|Conversation book auto-read finished 🎉|会話の本の自動読み上げが完了 🎉|会话书自动朗读完成 🎉
চালু করলে এই বইয়ের শুরু থেকে শেষ পর্যন্ত かいわ অটোমেটিক শোনা যাবে।|Turn this on to hear every conversation from start to finish.|オンにすると本全体の会話を最初から最後まで自動再生します。|开启后可自动播放整本书的会话。
পুরো|Full|全体|完整
পুরো বই চলছে|Whole book playing|本全体を再生中|正在播放整本书
প্রথমে «অডিওতে বাংলা অর্থ» রেখে শোনো, তারপর বন্ধ করে শুধু জাপানি শোনো ও A/B-র ভূমিকায় জোরে বলো।|First listen with Bangla audio on, then turn it off, hear only Japanese and speak both roles aloud.|最初はベンガル語音声ありで聞き、次にオフにして日本語だけを聞き、A/Bの役割を声に出します。|先打开孟加拉语音频听，再关闭它只听日语，并大声朗读 A/B 角色。
বই|Book|本|书
হেডফোনে এই かいわ শোনো|Listen to this conversation with headphones|ヘッドホンでこの会話を聞く|用耳机听这段会话
উত্তর দেখা যাচ্ছে। আবার জাপানি দেখতে চাপুন।|The answer is visible. Tap to see Japanese again.|答えを表示中。タップして日本語に戻ります。|正在显示答案。点击再次查看日语。
চাপ = অর্থ দেখো 🔄|Tap to see meaning 🔄|タップで意味を表示 🔄|点击显示意思 🔄
চাপ = জাপানি দেখো 🔄|Tap to see Japanese 🔄|タップで日本語を表示 🔄|点击显示日语 🔄
ট্যাপ করো|Tap|タップ|点击
লেসন বেছে «বানাও» চাপো|Choose a lesson and tap “Build”|レッスンを選んで「作成」をタップ|选择课程并点击“生成”
সব {} শব্দ|All {} words|すべての{}単語|所有 {} 个单词
সব শব্দ (|All words (|所有单词（|所有单词（
✅ পারি:|✅ Known:|✅ 覚えた：|✅ 已会：
いみ ・ অর্থ|Meaning|意味|意思
デッキをつくる ・ বানাও|Build deck|デッキを作成|生成卡组
🔁 আবার:|🔁 Again:|🔁 もう一度：|🔁 再来：
টি দেখানো হচ্ছে|shown|件表示中|条正在显示
ぶんぽう বা বাংলা দিয়ে খোঁজো…|Search by grammar or Bangla…|文法またはベンガル語で検索…|按语法或孟加拉语搜索…
জাপানি শেখার|Learn Japanese|日本語学習|学习日语
নতুন অভিজ্ঞতা।|A new experience.|新しい体験。|全新体验。
তোমার গন্তব্য:|Your destination:|あなたの目的地：|你的目的地：
নিজেকে যাচাই করো|Test yourself|自分を試す|检验自己
Popup-এর ঘরে আঙুল বা মাউস দিয়ে লেখো।|Draw inside the popup with your finger or mouse.|ポップアップ内で指またはマウスで書く。|用手指或鼠标在弹窗内书写。
অক্ষরটির উচ্চারণ শোনো|Hear the character pronunciation|文字の発音を聞く|听这个字符的发音
আগে stroke order দেখো, তারপর গাইড রেখে লেখো। শেষে গাইড লুকিয়ে নিজে লিখে মিলের হিসাব দেখো।|Watch the stroke order, trace the guide, then hide it and compare your writing.|筆順を見てガイドをなぞり、最後に隠して自分で書いて一致度を確認します。|先看笔顺，再描红，最后隐藏引导独立书写并查看匹配度。
আগের অক্ষর|Previous character|前の文字|上一个字符
কীবোর্ড: ← আগের ・ → পরের ・ Esc বন্ধ|Keyboard: ← previous · → next · Esc close|キーボード：← 前 ・ → 次 ・ Esc 閉じる|键盘：← 上一个 ・ → 下一个 ・ Esc 关闭
গাইড দেখে লেখো, তারপর «গাইড লুকাও» চাপো। লেখা শেষে কত শতাংশ আকৃতি মিলেছে দেখো।|Trace the guide, hide it, then see how closely your shape matches.|ガイドをなぞってから隠し、形の一致率を確認します。|先描红，再隐藏引导，最后查看形状匹配百分比。
গাইড রেখে লেখো|Write with the guide|ガイド付きで書く|带引导书写
টি stroke|strokes|画|笔画
টি অক্ষর|characters|文字|个字符
পরের অক্ষর|Next character|次の文字|下一个字符
বন্ধ করো|Close|閉じる|关闭
যে অক্ষর শিখবে সেটিতে চাপো — stroke order, নিজে লেখা ও মিলের হিসাব popup-এ খুলবে।|Tap a character to open stroke order, free practice and accuracy in a popup.|文字をタップすると筆順・自由練習・一致度がポップアップで開きます。|点击字符即可在弹窗中打开笔顺、自由书写和匹配度。
লেখা শেষে কত শতাংশ আকৃতি মিলেছে তা দেখো।|See what percentage of the shape matches after writing.|書いた後に形の一致率を確認します。|书写后查看形状匹配百分比。
হিরাগানা / কাতাকানা|Hiragana / Katakana|ひらがな・カタカナ|平假名／片假名
👆 যে কোনো অক্ষর চাপো — লেখার প্রক্রিয়া, অনুশীলন ও মিল popup-এ খুলবে|👆 Tap any character to open its writing process, practice and accuracy|👆 文字をタップすると書き方・練習・一致度が開きます|👆 点击任意字符即可打开书写过程、练习和匹配度
💡 শেখার নিয়ম:|💡 Learning rule:|💡 学習のルール：|💡 学习规则：
Popup-এ গাইড লুকিয়ে মনে করে লেখো। ভুল হলে আবার stroke দেখো।|Hide the guide in the popup and write from memory. Review the strokes if you make a mistake.|ポップアップでガイドを隠して記憶で書き、間違えたら筆順を見直します。|在弹窗中隐藏引导凭记忆书写，出错就再看笔顺。
{} শোনো|Listen to {}|{}を聞く|听 {}
{}-এর {}টি কাঞ্জি — বাংলা অর্থ, পড়া, stroke order ও হাতে লেখার অনুশীলন|{} kanji ({}) — Bangla meanings, readings, stroke order and handwriting practice|{}の{}字の漢字 — 意味・読み・筆順・手書き練習|{} 的 {} 个汉字——孟加拉语含义、读音、笔顺和书写练习
এই লেভেলে এই কাঞ্জির শব্দ নেই।|No words for this kanji at this level.|このレベルにはこの漢字の単語がありません。|此级别没有这个汉字的单词。
এই লেভেলে এখনো কাঞ্জি যোগ করা হয়নি। অ্যাডমিন প্যানেল থেকে কাঞ্জি যোগ করা যাবে।|No kanji have been added at this level. Add them from the admin panel.|このレベルにはまだ漢字がありません。管理画面から追加できます。|此级别尚未添加汉字。可从管理面板添加。
কাঞ্জি {}|Kanji {}|漢字 {}|汉字 {}
কাঞ্জির দিকে তাকিয়ে বাংলা অর্থটা একটি ছবির মতো কল্পনা করো।|Look at the kanji and picture its Bangla meaning as an image.|漢字を見てベンガル語の意味を絵のように想像します。|看着汉字，把孟加拉语意思想象成一幅图。
গাইড দেখে লেখো, তারপর «না দেখে লেখো» চাপো — আঙুল বা মাউস দিয়ে ঘরের ভিতরে লেখো।|Trace the guide, then choose “Write without looking” and draw inside the box.|ガイドをなぞってから「見ずに書く」を選び、枠内に指またはマウスで書きます。|先描红，再选择“不看书写”，在框内用手指或鼠标写。
ছবি + অর্থ|Picture + meaning|絵・意味|图像＋意思
টি উদাহরণ|examples|例|个例句
ধাপে লেখো|Write in steps|ステップで書く|分步书写
না দেখে লেখো|Write without looking|見ずに書く|不看书写
পড়া বলো|Say the reading|読みを言う|读出读音
লাল stroke আগে, তারপর পরেরটা। Auto চালিয়ে দেখো।|Red stroke first, then the next. Press Auto to watch.|赤いstrokeが先、その次へ。Autoで再生します。|先红色笔画，再下一笔。点击自动播放观看。
おんよみ ・ অন-য়োমি|On reading|音読み|音读
かんじ, বাংলা অর্থ বা পড়া দিয়ে খোঁজো…|Search by kanji, Bangla meaning or reading…|漢字・ベンガル語の意味・読みで検索…|按汉字、孟加拉语意思或读音搜索…
くんよみ ・ কুন-য়োমি|Kun reading|訓読み|训读
れい ・ উদাহরণ|Examples|例|例句
👆 যে কোনো কাঞ্জি চাপো — লেখা, হাতের অনুশীলন ও উদাহরণ popup-এ খুলবে|👆 Tap any kanji to open writing, handwriting practice and examples|👆 漢字をタップすると書き方・手書き練習・例が開きます|👆 点击任意汉字即可打开书写、手写练习和例句
💡 মনে রাখার কৌশল:|💡 Memory tip:|💡 記憶のコツ：|💡 记忆技巧：
A/B — দুজনের কথোপকথন। লাইনে চাপ = শোনা|A/B — a two-person conversation. Tap a line to hear it|A/B — 2人の会話。行をタップして聞く|A/B——两人会话。点击一行即可听
{}/{} উত্তর|{}/{} answers|{}/{}回答|{}/{} 个答案
টি|items|件|项
পুরো লেসন অটো-রিডিং|Read the whole lesson|レッスン全体を自動読み上げ|自动朗读整课
প্যাটার্ন|Patterns|パターン|句型
সব শব্দ + সরাসরি বাংলা অর্থ অটো-রিডিং (watashi = আমি)|All words plus direct Bangla meanings (watashi = I)|全単語と直接のベンガル語の意味を自動読み上げ（watashi = 私）|所有单词加直接孟加拉语意思自动朗读（watashi = 我）
সহজ করে বুঝো:|Understand it simply:|簡単に理解：|简单理解：
— এই লেসনের সম্পূর্ণ たんご।|— all words in this lesson.|— このレッスンのすべての単語。|——本课全部单词。
✅ সঠিক উত্তর:|✅ Correct answer:|✅ 正解：|✅ 正确答案：
かいわ অটো-রিডিং (বাংলা অর্থসহ)|Conversation auto-read with Bangla meaning|会話の自動読み上げ（ベンガル語の意味付き）|会话自动朗读（含孟加拉语意思）
かいわ ・ কথোপকথন|Conversation|会話|会话
きょうかしょ পাতা|Textbook page|教科書のページ|课本页
この かは ありません|This lesson does not exist|この課はありません|这一课不存在
ぶんけい ・ বাক্যের ধরন|Sentence patterns|文型|句型
ぶんけい・れいぶん অটো-রিডিং (বাংলা অর্থসহ)|Pattern and example auto-read with Bangla meaning|文型・例文の自動読み上げ（ベンガル語の意味付き）|句型和例句自动朗读（含孟加拉语意思）
れいぶん ・ উদাহরণ|Examples|例文|例句
🎉 পারফেক্ট!|🎉 Perfect!|🎉 パーフェクト！|🎉 完美！
🏆 স্কোর:|🏆 Score:|🏆 スコア：|🏆 得分：
🔁 এই লেসনের কুইজ আবার দাও|🔁 Retake this lesson quiz|🔁 このレッスンのクイズをもう一度|🔁 重做本课测验
{} ・ লেসন অনুযায়ী শব্দ|{} · words by lesson|{} ・ レッスン別単語|{} · 按课单词
{}-এর {}টি শব্দ — প্রতিটি শব্দ আগে ひらがな/カタカナ-তে, তারপর Rōmaji ও বাংলা অর্থ।|{} words in {} — first hiragana/katakana, then romaji and Bangla meaning.|{}の{}単語 — ひらがな・カタカナ、ローマ字、ベンガル語の意味の順。|{} 的 {} 个单词——先假名，再罗马字和孟加拉语意思。
শব্দ ও বাংলা অর্থ|Words and Bangla meanings|単語とベンガル語の意味|单词和孟加拉语意思
সব শব্দে খোঁজো|Search all words|すべての単語を検索|搜索所有单词
negative marking নেই|No negative marking|減点なし|无负分
{} মক টেস্ট|{} mock test|{}模擬試験|{} 模拟考试
{}-এর かんじ ও পড়া|Kanji and readings from {}|{}の漢字と読み|{} 的汉字和读音
{}টি প্রশ্ন|{} questions|{}問|{} 道题
কঠিন মোড|Hard mode|ハードモード|困难模式
জাপানি ↔ বাংলা / Romaji|Japanese ↔ Bangla / Romaji|日本語 ↔ ベンガル語／ローマ字|日语 ↔ 孟加拉语／罗马字
মক টেস্টের প্রশ্নও প্রতিবার নতুন করে মেশানো হয়। সময় শেষ হওয়ার আগেই সব প্রশ্নের উত্তর দাও; ভুল হলে সংশ্লিষ্ট লেসনে ফিরে আবার পড়ে নাও।|Mock questions are reshuffled every time. Answer before time runs out and review the related lesson after mistakes.|模擬問題も毎回シャッフルされます。時間内に全問回答し、間違えたら関連レッスンを復習します。|模拟题每次都会重新混合。请在时间结束前作答，答错后回到相关课程复习。
মিনিট|minutes|分|分钟
মোট|Total|合計|总计
আগে লেসন-ভিত্তিক কুইজ করবে?|Want a lesson-based quiz first?|先にレッスン別クイズをしますか？|想先做按课测验吗？
প্রতিবার নতুন|New every time|毎回新しい|每次更新
র‍্যান্ডম|Random|ランダム|随机
র‍্যান্ডম কুইজ|Random quiz|ランダムクイズ|随机测验
লেসন-ভিত্তিক|Lesson-based|レッスン別|按课
শুরু করো|Start|始める|开始
Minna no Nihongo-র মতো পাতা|Pages like Minna no Nihongo|みんなの日本語のようなページ|像《大家的日语》一样的页面
かいのれんしゅうちょう|Conversation book|会話練習帳|会话练习册
かいわ শোনো (বাংলা অর্থসহ)|Listen to the conversation with Bangla meaning|会話を聞く（ベンガル語の意味付き）|听会话（含孟加拉语意思）
たんご + বাংলা অর্থ শোনো|Listen to words and Bangla meanings|単語とベンガル語の意味を聞く|听单词和孟加ラ語意思
ぺーじがありません|This page does not exist|このページはありません|此页不存在
れんしゅうへ|Take the quiz|クイズへ|去做测验
・ অনুশীলন|· Practice|・ 練習|· 练习
・ উদাহরণ|· Examples|・ 例文|· 例句
・ কথোপকথন|· Conversation|・ 会話|· 会话
・ বাক্যের ধরন|· Sentence patterns|・ 文型|· 句型
・ ব্যাকরণ|· Grammar|・ 文法|· 语法
{} শব্দ|{} words|{}単語|{} 个单词
{} শব্দের অর্থ|Meanings of {} words|{}単語の意味|{} 个单词的意思
{}-এর {}টি শব্দ|{} words in {}|{}の{}単語|{} 的 {} 个单词
লেসন অনুযায়ী|By lesson|レッスン別|按课
আঙুল বা মাউস দিয়ে লেখা শেষ করলেই এখানে মিলের শতকরা দেখা যাবে।|Your accuracy percentage appears here as soon as you finish drawing.|書き終わるとここに一致率が表示されます。|书写完成后，这里会显示匹配百分比。
লেখার আকৃতির মিল|Shape accuracy|形の一致度|形状准确度
কিছু একটা আটকে গেছে|Something went wrong|問題が発生しました|出了点问题
もういちど|Try again|もう一度|再试一次
ページをよみこめませんでした|The page could not load. Please reload and try again.|ページを読み込めませんでした。再読み込みしてください。|页面加载失败。请重新加载后再试。
{}-এর অ্যানিমেটেড ত্রি-মাত্রিক দৃশ্য|Animated 3D scene of {}|{}のアニメーション3Dシーン|{} 的动画 3D 场景
জাপান|Japan|日本|日本
かんじ দেখানো / লুকানো|Show or hide kanji|漢字の表示・非表示|显示或隐藏汉字
ইন্টারনেট সংযোগ নেই—সংরক্ষিত কনটেন্ট দিয়ে শেখা চলবে|No internet — learning continues with saved content|インターネットなし — 保存済みコンテンツで学習を続けます|无网络——使用已保存内容继续学习
ফুটার থেকে মিনাসান হোম|Minasan home from footer|フッターからMinasanホーム|从页脚返回 Minasan 首页
বাংলা ভাষাভাষীদের জন্য Minna no Nihongo-ভিত্তিক জাপানি শেখার সহজ পথ—শব্দ, কানা, কাঞ্জি, কথোপকথন ও অনুশীলন।|An easy Minna no Nihongo-based path to Japanese for Bangla speakers — words, kana, kanji, conversation and practice.|ベンガル語話者のためのMinna no Nihongoベースの日本語学習 — 単語、かな、漢字、会話、練習。|面向孟加拉语使用者的《大家的日语》日语学习捷径——单词、假名、汉字、会话和练习。
মক|Mock|模擬|模拟
মিনাসান|Minasan|みなさん|Minasan
মিনাসান হোম|Minasan home|Minasanホーム|Minasan 首页
みなさん|Minasan|みなさん|Minasan
アカウント|Account|アカウント|账户
জাপানি শেখো সহজে|Learn Japanese easily|日本語を簡単に学ぼう|轻松学习日语
Stroke order দেখে ধাপে ধাপে লেখা|Step-by-step writing with stroke order|筆順を見ながらステップごとに書く|根据笔顺分步书写
অর্থ, পড়া, stroke ও হাতে লেখা|Meaning, reading, strokes and handwriting|意味・読み・筆順・手書き|意思、读音、笔顺和手写
আগের ধাপ:|Previous step:|前のステップ：|上一步：
পরের ধাপ:|Next step:|次のステップ：|下一步：
প্রতিটি লেসনের প্রশ্ন অনুশীলন|Practice questions for every lesson|各レッスンの問題を練習|练习每课题目
প্রতিবার নতুন প্রশ্ন|New questions every time|毎回新しい問題|每次新题
র‍্যান্ডম|Random|ランダム|随机
লেভেল অনুযায়ী শব্দ ও বাংলা অর্থ|Words and Bangla meanings by level|レベル別単語とベンガル語の意味|按级别的单词和孟加拉语意思
শব্দের অর্থ|Word meanings|単語の意味|单词意思
শেষ|Finish|終了|完成
সব মিলিয়ে নিজেকে যাচাই|Test everything together|すべてをまとめて確認|综合检验自己
ভিডিওর শব্দ চালু আছে কি না দেখে নাও|Check whether the video sound is on|動画の音声がオンか確認してください|请检查视频声音是否开启
{}-এর পরিচয় ভিডিও|Introduction video for {}|{}の紹介動画|{} 的介绍视频
অ্যাডমিন|Admin|管理|管理员
থেকে ভিডিও যোগ করলে পরেরবার এখানে দেখাবে।|Add a video and it will appear here next time.|動画を追加すると次回ここに表示されます。|添加视频后，下次会显示在这里。
উত্তর পর্যালোচনা|Answer review|解答レビュー|答案回顾
উত্তর:|Answer:|答え：|答案：
এই মুহূর্তে প্রশ্ন তৈরি করা যায়নি। আবার চেষ্টা করো।|Questions could not be generated right now. Please try again.|現在問題を作成できません。もう一度お試しください。|暂时无法生成题目。请重试。
পরের প্রশ্ন|Next question|次の問題|下一题
পর্যালোচনার ফিল্টার|Review filter|レビューフィルター|回顾筛选
প্রশ্নে চাপ দাও, তারপর পরের ধাপে যাও|Tap a question, then continue to the next step|問題をタップして次のステップへ|点击题目，然后进入下一步
মক টেস্টের পরীক্ষক মোডে সঠিক উত্তর ও ব্যাখ্যা ফলাফল পাতায় দেখানো হবে।|In mock exam mode, correct answers and explanations appear on the result page.|模擬試験モードでは正解と解説が結果ページに表示されます。|模拟考试模式中，正确答案和解析会显示在结果页。
সঠিক উত্তর|Correct answer|正解|正确答案
স্কোর:|Score:|スコア：|得分：
✅ সঠিক!|✅ Correct!|✅ 正解！|✅ 正确！
❌ সঠিক উত্তর:|❌ Correct answer:|❌ 正解：|❌ 正确答案：
・ প্রশ্ন|· Question|・ 問題|· 问题
অটো|Auto|自動|自动
google বাংলা|Google Bangla|Google ベンガル語|Google 孟加拉语
Minna no Nihongo-র {} ・ {}টি かいわ ・ かな + Romaji + বাংলা|Minna no Nihongo {} · {} conversations · kana + romaji + Bangla|みんなの日本語 {} ・ 会話{} ・ かな＋ローマ字＋ベンガル語|大家的日语 {} · {} 段会话 · 假名＋罗马字＋孟加拉语
টি stroke ・|strokes ·|画 ・|笔画 ·
・ জাপানি শেখো সহজে|· Learn Japanese easily|・ 日本語を簡単に学ぼう|· 轻松学习日语
・ প্রশ্ন|· Question|・ 問題|· 问题
・ জাপানি শেখো সহজে|· Learn Japanese easily|・ 日本語を簡単に学ぼう|· 轻松学习日语
/foisal420 ছাড়া অন্য কোনো admin URL নেই। পরিবর্তন এই ডিভাইসে local-ভাবে সংরক্ষিত হয়; Supabase কনফিগার থাকলে ক্লাউডেও sync হয়।|/foisal420 is the only admin URL. Changes save locally and sync to the cloud when Supabase is configured.|/foisal420 が唯一の管理URLです。変更はローカルに保存され、Supabase設定時はクラウドにも同期されます。|/foisal420 是唯一的管理员网址。更改会保存在本地，配置 Supabase 后也会同步到云端。
3D দৃশ্য|3D scene|3Dシーン|3D 场景
3D দৃশ্য প্রিভিউ|3D scene preview|3Dシーンプレビュー|3D 场景预览
Admin account-এ sign in|Sign in to an admin account|管理者アカウントにサインイン|登录管理员账户
Admin session যাচাই হচ্ছে…|Checking admin session…|管理者セッションを確認中…|正在验证管理员会话…
Cloud admin session সক্রিয় — কনটেন্ট সংরক্ষণ ও ভিডিও আপলোড অনুমোদিত।|Cloud admin session active — content saving and video uploads are enabled.|クラウド管理者セッション有効 — コンテンツ保存と動画アップロードが許可されています。|云端管理员会话已激活——可以保存内容和上传视频。
Cloud admin লগইন প্রয়োজন|Cloud admin sign-in required|クラウド管理者のログインが必要|需要云端管理员登录
Cloud ভিডিও আপলোড করতে admin account-এ sign in করে app_metadata.role = admin সেট করো।|Sign in as admin and set app_metadata.role = admin to upload videos.|動画をアップロードするには管理者でサインインし、app_metadata.role = admin を設定してください。|要上传云端视频，请登录管理员账户并设置 app_metadata.role = admin。
English keywords (কমা দিয়ে)|English keywords (comma separated)|英語キーワード（カンマ区切り）|英文关键词（逗号分隔）
Hard — কাছাকাছি অপশন|Hard — similar options|ハード — 似た選択肢|困难——相近选项
Hero-র প্রধান শিরোনাম|Hero main title|ヒーローのメインタイトル|主视觉主标题
Hero-র বিবরণ|Hero description|ヒーローの説明|主视觉描述
JSON ডাউনলোড|Download JSON|JSONをダウンロード|下载 JSON
JSON ফাইলটি পড়া যায়নি।|The JSON file could not be read.|JSONファイルを読み込めませんでした。|无法读取 JSON 文件。
JSON সঠিক নয়। কমা, ব্র্যাকেট ও কোটেশন যাচাই করো।|Invalid JSON. Check commas, brackets and quotes.|JSONが正しくありません。カンマ、括弧、引用符を確認してください。|JSON 无效。请检查逗号、括号和引号。
Kun’yomi (কমা দিয়ে)|Kun’yomi (comma separated)|訓読み（カンマ区切り）|训读（逗号分隔）
MP4/WebM/Google-hosted direct URL, YouTube বা Vimeo লিংক দেওয়া যাবে। প্রথম ভিডিওটি ইন্ট্রোতে ব্যবহার হবে।|Use MP4/WebM, a direct hosted URL, YouTube or Vimeo. The first video is used for the intro.|MP4/WebM、直接URL、YouTube、Vimeoが使えます。最初の動画がイントロに使われます。|可使用 MP4/WebM、直接托管链接、YouTube 或 Vimeo。第一个视频用于片头。
Minasan অ্যাডমিন প্যানেল|Minasan admin panel|Minasan管理パネル|Minasan 管理面板
Onboarding রিসেট|Reset onboarding|オンボーディングをリセット|重置引导
On’yomi (কমা দিয়ে)|On’yomi (comma separated)|音読み（カンマ区切り）|音读（逗号分隔）
Supabase Storage পাওয়া যায়নি।|Supabase Storage is unavailable.|Supabase Storageが見つかりません。|Supabase Storage 不可用。
Supabase admin অনুমতি পাওয়া যায়নি। Admin হিসেবে sign in করে role ও schema আবার যাচাই করো।|Supabase admin permission denied. Sign in as admin and verify the role and schema.|Supabase管理者権限がありません。管理者でサインインし、roleとschemaを確認してください。|Supabase 管理员权限被拒绝。请以管理员身份登录并检查角色和架构。
[জাপানি, Romaji, বাংলা]|[Japanese, Romaji, Bangla]|[日本語、ローマ字、ベンガル語]|[日语、罗马字、孟加拉语]
[প্যাটার্ন, বাংলা ব্যাখ্যা, জাপানি উদাহরণ, বাংলা অর্থ, Romaji, উচ্চারণ]|[Pattern, Bangla explanation, Japanese example, Bangla meaning, Romaji, pronunciation]|[文型、ベンガル語説明、日本語例、ベンガル語意味、ローマ字、発音]|[句型、孟加拉语说明、日语例句、孟加拉语意思、罗马字、发音]
[প্রশ্ন, অপশন-array, সঠিক index, ব্যাখ্যা]|[Question, options array, correct index, explanation]|[問題、選択肢配列、正解index、解説]|[问题、选项数组、正确索引、解析]
{} কাঞ্জি মুছে ফেলো|Delete {} kanji|{}の漢字を削除|删除 {} 汉字
{} কানা মুছে ফেলো|Delete {} kana|{}のかなを削除|删除 {} 假名
{} মুছে ফেলো|Delete {}|{}を削除|删除 {}
{} রিসেট হয়েছে।|{} reset.|{}をリセットしました。|{} 已重置。
অক্ষর|Character|文字|字符
অপশন {}|Option {}|選択肢 {}|选项 {}
অপ্রয়োজনীয় বা ভুল লেখা temporarily hide করো। মুছে ফেলা ছাড়াই শব্দ, ব্যাকরণ, কাঞ্জি, কানা, সংলাপ ও কুইজ থেকে সরাতে পারবে।|Temporarily hide unnecessary or incorrect content without deleting it from words, grammar, kanji, kana, dialogues and quizzes.|不要な内容や誤りを削除せず、単語・文法・漢字・かな・会話・クイズから一時的に非表示にできます。|无需删除即可暂时从单词、语法、汉字、假名、对话和测验中隐藏不需要或错误的内容。
অর্থ, on/kun পড়া, stroke সংখ্যা ও ইংরেজি keyword যোগ/edit/remove করো।|Add, edit or remove meanings, on/kun readings, stroke counts and English keywords.|意味、音訓、画数、英語キーワードを追加・編集・削除します。|添加、编辑或删除意思、音训读音、笔画数和英文关键词。
অ্যাডমিন প্যানেল|Admin panel|管理パネル|管理面板
অ্যাডমিন বিভাগ|Admin sections|管理セクション|管理分区
আনুমানিক সময় (মিনিট)|Estimated time (minutes)|推定時間（分）|预计时间（分钟）
আপলোড ব্যর্থ: {}|Upload failed: {}|アップロード失敗：{}|上传失败：{}
আপলোড…|Uploading…|アップロード中…|上传中…
ইংরেজি শিরোনাম|English title|英語タイトル|英文标题
উদাহরণ (s)|Examples (s)|例文 (s)|例句 (s)
উৎস|Source|ソース|来源
এই তালিকায় কোনো কানা নেই। «কানা» চাপে নতুন যোগ করো।|No kana in this list. Use “Kana” to add one.|このリストにかなはありません。「かな」から追加してください。|此列表没有假名。点击“假名”添加。
এই ফিল্টারে কোনো কনটেন্ট নেই।|No content matches this filter.|このフィルターに一致するコンテンツはありません。|没有符合此筛选条件的内容。
এই লেভেলে লেসন নেই। নতুন লেসন যোগ করো।|No lessons at this level. Add a new lesson.|このレベルにレッスンはありません。新しいレッスンを追加してください。|此级别没有课程。请添加新课程。
একই কাঞ্জি অক্ষর দুবার আছে। একটি মুছে বা বদলে আবার সংরক্ষণ করো।|This kanji appears twice. Remove or replace one and save again.|同じ漢字が2回あります。1つを削除または変更して保存してください。|同一汉字出现了两次。请删除或替换一个后重新保存。
একই কানা অক্ষর দুবার আছে। একটি মুছে বা বদলে আবার সংরক্ষণ করো।|This kana appears twice. Remove or replace one and save again.|同じかな文字が2回あります。1つを削除または変更して保存してください。|同一假名出现了两次。请删除或替换一个后重新保存。
এখনো কাস্টম প্রশ্ন নেই। Generated প্রশ্ন থেকেই মক টেস্ট হবে।|No custom questions yet. Mock tests will use generated questions.|カスタム問題はまだありません。模擬試験は生成問題を使用します。|还没有自定义题目。模拟考试将使用生成的题目。
এখনো ভিডিও নেই—অ্যানিমেটেড 3D ইন্ট্রো দেখানো হবে।|No videos yet — an animated 3D intro will be shown.|動画はまだありません — アニメーション3Dイントロを表示します。|还没有视频——将显示动画 3D 片头。
এখানে যোগ করা প্রশ্ন মক টেস্টে generated প্রশ্নের সঙ্গে মিশে যাবে।|Questions added here are mixed with generated questions in mock tests.|ここで追加した問題は模擬試験で生成問題と混合されます。|这里添加的题目会在模拟考试中与生成的题目混合。
কঠিনতা|Difficulty|難易度|难度
কনটেন্ট দৃশ্যমানতা|Content visibility|コンテンツの表示設定|内容可见性
কনটেন্ট দৃশ্যমানতা সংরক্ষিত হয়েছে।|Content visibility saved.|コンテンツの表示設定を保存しました。|内容可见性已保存。
কনটেন্ট ধরন|Content type|コンテンツタイプ|内容类型
কনটেন্ট লুকানো ও দেখানো|Hide and show content|コンテンツの表示・非表示|隐藏和显示内容
কাঞ্জি, বাংলা বা পড়া দিয়ে খোঁজো…|Search by kanji, Bangla or reading…|漢字・ベンガル語・読みで検索…|按汉字、孟加拉语或读音搜索…
কানা কনটেন্ট সংরক্ষিত হয়েছে।|Kana content saved.|かなコンテンツを保存しました。|假名内容已保存。
কানা পরিবর্তন সংরক্ষণ|Save kana changes|かなの変更を保存|保存假名更改
কানা ম্যানেজার|Kana manager|かな管理|假名管理
কাস্টম প্রশ্ন|Custom questions|カスタム問題|自定义题目
কাস্টম মক প্রশ্ন|Custom mock questions|カスタム模擬問題|自定义模拟题
কুইজ (q)|Quiz (q)|クイズ (q)|测验 (q)
ক্রম|Order|順序|顺序
ক্লাউড কনটেন্ট রিফ্রেশ হয়েছে।|Cloud content refreshed.|クラウドコンテンツを更新しました。|云端内容已刷新。
ক্লাউড থেকে আনা যায়নি; লোকাল কনটেন্ট ব্যবহার হচ্ছে।|Could not fetch cloud content; using local content.|クラウドから取得できません。ローカルコンテンツを使用します。|无法获取云端内容；正在使用本地内容。
ক্লাউড রিফ্রেশ|Refresh cloud|クラウドを更新|刷新云端
খোঁজো|Search|検索|搜索
গন্তব্য ও ভিডিও|Destinations and videos|目的地と動画|目的地和视频
গন্তব্য ও ভিডিও ম্যানেজার|Destination and video manager|目的地・動画マネージャー|目的地和视频管理
গন্তব্য ও ভিডিও সংরক্ষণ হয়েছে।|Destinations and videos saved.|目的地と動画を保存しました。|目的地和视频已保存。
গন্তব্য যোগ|Add destination|目的地を追加|添加目的地
গন্তব্য, ভিডিও, লেসন, কাঞ্জি, প্রশ্ন, মক টেস্ট ও সাইট সেটিংস—সবকিছু এখান থেকে পরিচালনা করো।|Manage destinations, videos, lessons, kanji, questions, mock tests and site settings here.|目的地・動画・レッスン・漢字・問題・模擬試験・サイト設定をここで管理します。|在此管理目的地、视频、课程、汉字、题目、模拟考试和网站设置。
জাপানি নাম|Japanese name|日本語名|日语名称
জাপানি শিরোনাম|Japanese title|日本語タイトル|日语标题
টি কনটেন্ট লুকানো আছে।|items hidden.|件非表示。|项已隐藏。
টি দেখাও|Show|件表示|显示
ড্যাশবোর্ড|Dashboard|ダッシュボード|仪表盘
দৃশ্যমানতা কনটেন্ট খুঁজুন|Search visibility content|表示設定のコンテンツを検索|搜索可见性内容
দৃশ্যমানতা সংরক্ষণ|Save visibility|表示設定を保存|保存可见性
নতুন|New|新規|新建
নতুন prefecture যোগ/মুছে ফেলো; প্রতিটির একাধিক ভিডিও ও 3D দৃশ্য নিয়ন্ত্রণ করো। প্রথম ভিডিওটিই ইন্ট্রোতে বাজবে।|Add or remove prefectures; manage multiple videos and the 3D scene for each. The first video plays in the intro.|都道府県の追加・削除、複数の動画と3Dシーンを管理します。最初の動画がイントロで再生されます。|添加或删除都道府县；管理各自的多个视频和 3D 场景。第一个视频用于片头播放。
নতুন ব্যবহারকারীর গন্তব্য ও ভিডিও ইন্ট্রো|First-run destination and video intro|新規ユーザーの目的地・動画イントロ|新用户目的地和视频片头
নতুন লাইনে যা লিখবে, তা accent রঙে দেখাবে।|Text on a new line appears in the accent color.|改行したテキストはアクセントカラーで表示されます。|新一行中的文字会显示为强调色。
নতুন লেসন|New lesson|新しいレッスン|新课程
নতুন সারি যোগ|Add row|行を追加|添加行
নিচের কাজগুলো লোকাল admin override মুছে built-in/ক্লাউড কনটেন্ট ফিরিয়ে আনে।|These actions remove local admin overrides and restore built-in or cloud content.|以下の操作でローカルの管理上書きを削除し、内蔵またはクラウドのコンテンツを復元します。|这些操作会删除本地管理员覆盖并恢复内置或云端内容。
পরিবর্তন এই browser-এ সংরক্ষিত হবে। সব ডিভাইসে ভিডিও আপলোড ও কনটেন্ট প্রকাশ করতে Supabase সেটআপ ও admin লগইন প্রয়োজন।|Changes are saved in this browser. Supabase setup and admin sign-in are required to upload videos and publish on every device.|変更はこのブラウザに保存されます。全端末で動画アップロードと公開にはSupabase設定と管理者ログインが必要です。|更改保存在此浏览器中。要在所有设备上传视频和发布内容，需要设置 Supabase 并登录管理员。
পরিবর্তন সংরক্ষণ|Save changes|変更を保存|保存更改
পাবলিক অ্যাপে ফিরতে উপরের মেনু থেকে হোম-এ যাও। এই পাতার URL সার্চ ইঞ্জিনে index হয় না।|Use the top menu to return to the public app. This page is not indexed by search engines.|上のメニューから公開アプリに戻れます。このページは検索エンジンにインデックスされません。|使用顶部菜单返回公共应用。此页面不会被搜索引擎索引。
পাস মার্ক (%)|Pass mark (%)|合格点（%）|及格分（%）
প্রতিটি কানা সারিতে অক্ষর ও Romaji দিতে হবে।|Every kana row needs a character and romaji.|かなの各行に文字とローマ字が必要です。|每个假名行都需要字符和罗马字。
প্রতিটি প্রশ্নে প্রশ্ন ও অন্তত দুটি অপশন দিতে হবে।|Every question needs a prompt and at least two options.|各問題に問題文と2つ以上の選択肢が必要です。|每道题都需要题干和至少两个选项。
প্রতিটি শব্দ: [জাপানি, Romaji, English, বাংলা]|Each word: [Japanese, Romaji, English, Bangla]|各単語：[日本語、ローマ字、英語、ベンガル語]|每个单词：[日语、罗马字、英语、孟加拉语]
প্রথম পর্দার লেখা, onboarding এবং টাইমড মক টেস্ট নিয়ন্ত্রণ করো।|Control the hero text, onboarding and timed mock tests.|最初の画面のテキスト、オンボーディング、時間制限付き模擬試験を管理します。|控制首页文字、引导和限时模拟考试。
প্রথম-use onboarding রিসেট হয়েছে। হোম খুললে গন্তব্য বাছাই দেখা যাবে।|First-run onboarding reset. Open home to choose a destination.|初回オンボーディングをリセットしました。ホームで目的地を選択できます。|首次引导已重置。打开首页即可选择目的地。
প্রয়োগ|Apply|適用|应用
প্রশ্ন {} মুছে ফেলো|Delete question {}|問題{}を削除|删除题目 {}
প্রশ্ন ব্যাংক|Question bank|問題バンク|题库
প্রশ্ন ব্যাংক সংরক্ষণ|Save question bank|問題バンクを保存|保存题库
প্রশ্ন ব্যাংক সংরক্ষিত হয়েছে।|Question bank saved.|問題バンクを保存しました。|题库已保存。
প্রশ্ন যোগ|Add question|問題を追加|添加题目
প্রশ্ন সংখ্যা|Number of questions|問題数|题目数量
ফাইল|File|ファイル|文件
ফাইলটি Storage-এর অনুমোদিত আকারের চেয়ে বড়।|The file exceeds the allowed Storage size.|ファイルがStorageの許可サイズを超えています。|文件超过 Storage 允许的大小。
বন্ধ করলে প্রথম দিন থেকেই মূল অ্যাপ খুলবে।|When off, the main app opens from the first day.|オフにすると初日からメインアプリが開きます。|关闭后，从第一天起就打开主应用。
বর্তমান account ({}) admin নয়। নিচের SQL চালিয়ে role দিন, তারপর sign out/in করুন।|The current account ({}) is not an admin. Run the SQL below, then sign out and back in.|現在のアカウント（{}）は管理者ではありません。下のSQLを実行し、サインアウト・サインインしてください。|当前账户（{}）不是管理员。请运行下面的 SQL，然后退出并重新登录。
বর্তমানে|Currently|現在|目前
বাংলা অর্থ|Bangla meaning|ベンガル語の意味|孟加拉语意思
বাংলা নাম|Bangla name|ベンガル語名|孟加拉语名称
বাংলা বিবরণ|Bangla description|ベンガル語の説明|孟加拉语描述
বাংলা শিরোনাম|Bangla title|ベンガル語タイトル|孟加拉语标题
বিভাগ|Section|セクション|分区
ব্যাকআপ ও ডেটা|Backup and data|バックアップとデータ|备份与数据
ব্যাকআপ, Import ও Restore|Backup, import and restore|バックアップ・インポート・復元|备份、导入和恢复
ব্যাকরণ (g)|Grammar (g)|文法 (g)|语法 (g)
ব্যাখ্যা|Explanation|解説|解析
ভিডিও URL|Video URL|動画URL|视频网址
ভিডিও {}|Video {}|動画 {}|视频 {}
ভিডিও {}-এর নাম|Video {} title|動画{}のタイトル|视频 {} 的标题
ভিডিও আপলোড হয়েছে। এখন পরিবর্তন সংরক্ষণ করো।|Video uploaded. Save your changes now.|動画をアップロードしました。変更を保存してください。|视频已上传。现在请保存更改。
ভিডিও যোগ|Add video|動画を追加|添加视频
ভিডিওর আকার 100 MB-এর বেশি। ছোট ফাইল ব্যবহার করো বা সরাসরি ভিডিও URL বসাও।|The video is larger than 100 MB. Use a smaller file or a direct URL.|動画が100MBを超えています。小さいファイルまたは直接URLを使用してください。|视频超过 100 MB。请使用较小的文件或直接视频网址。
মক টেস্ট কনফিগারেশন|Mock test configuration|模擬試験設定|模拟考试配置
মুছে ফেলো|Delete|削除|删除
যুক্ত ভিডিও|Attached videos|追加した動画|已添加视频
রিসেট অপশন|Reset options|リセットオプション|重置选项
লেসন কনটেন্ট সংরক্ষণ|Save lesson content|レッスン内容を保存|保存课程内容
লেসন নম্বর|Lesson number|レッスン番号|课程编号
লেসন মুছে ফেলো|Delete lesson|レッスンを削除|删除课程
লেসন, শব্দ ও বইয়ের কনটেন্ট|Lessons, words and book content|レッスン・単語・本の内容|课程、单词和课本内容
লেসন, শব্দ, ব্যাকরণ ও অনুশীলন সংরক্ষিত হয়েছে।|Lessons, words, grammar and practice saved.|レッスン・単語・文法・練習を保存しました。|课程、单词、语法和练习已保存。
লেসনের বাংলা বিবরণ|Lesson Bangla description|レッスンのベンガル語説明|课程孟加拉语描述
লোকাল-অনলি মোড:|Local-only mode:|ローカルのみモード：|仅本地模式：
শব্দ (v)|Words (v)|単語 (v)|单词 (v)
শব্দ বা অর্থ…|Word or meaning…|単語または意味…|单词或意思…
শিরোনাম, vocabulary, ব্যাকরণ, উদাহরণ, সংলাপ ও কুইজ—সবকিছু edit/add/remove করা যাবে।|Edit, add or remove titles, vocabulary, grammar, examples, dialogues and quizzes.|タイトル・語彙・文法・例・会話・クイズを編集・追加・削除できます。|可编辑、添加或删除标题、词汇、语法、例句、对话和测验。
শিরোনামহীন|Untitled|無題|无标题
শুধু MP4, WebM, Ogg বা MOV ভিডিও আপলোড করা যাবে।|Only MP4, WebM, Ogg or MOV videos can be uploaded.|MP4、WebM、Ogg、MOV動画のみアップロードできます。|只能上传 MP4、WebM、Ogg 或 MOV 视频。
শেষ সারি মুছে ফেলো|Delete last row|最後の行を削除|删除最后一行
সংরক্ষণ হচ্ছে…|Saving…|保存中…|保存中…
সংলাপ|Dialogue|会話|对话
সংলাপ (d)|Dialogue (d)|会話 (d)|对话 (d)
সক্রিয় উৎস:|Active source:|アクティブなソース：|当前来源：
সক্রিয় গন্তব্য|Active destination|有効な目的地|启用的目的地
সব admin পরিবর্তন JSON-এ export করে অন্য ডিভাইসে import করা যাবে। Supabase যুক্ত থাকলে content_documents table-এও sync হয়।|Export all admin changes to JSON for another device. With Supabase, changes also sync to content_documents.|すべての管理変更をJSONにエクスポートして別端末でインポートできます。Supabase接続時はcontent_documentsにも同期されます。|将所有管理员更改导出为 JSON，以便在其他设备导入。连接 Supabase 后也会同步到 content_documents。
সব কনটেন্ট এক জায়গা থেকে নিয়ন্ত্রণ|Control all content in one place|すべてのコンテンツを一か所で管理|在一个地方管理所有内容
সব গন্তব্য ও ভিডিও সংরক্ষণ|Save all destinations and videos|すべての目的地と動画を保存|保存所有目的地和视频
সময় (মিনিট)|Time (minutes)|時間（分）|时间（分钟）
সরাসরি ফাইল আপলোড করতে Supabase Storage কনফিগার করো; অথবা ভিডিওর URL বসাও।|Configure Supabase Storage for direct uploads, or paste a video URL.|直接アップロードにはSupabase Storageを設定するか、動画URLを貼り付けてください。|要直接上传文件，请配置 Supabase Storage；或者粘贴视频网址。
সাইট ও পরীক্ষার সেটিংস|Site and exam settings|サイトと試験の設定|网站和考试设置
সাইট সেটিংস|Site settings|サイト設定|网站设置
সাইট সেটিংস সংরক্ষিত হয়েছে।|Site settings saved.|サイト設定を保存しました。|网站设置已保存。
সুরক্ষিত ম্যানেজমেন্ট রুট|Protected management route|保護された管理ルート|受保护的管理路由
হিরাগানা ও কাতাকানা|Hiragana and Katakana|ひらがなとカタカナ|平假名和片假名
হিরাগানা/কাতাকানা অক্ষর ও Romaji যোগ, সম্পাদনা ও মুছে ফেলো। Standard অক্ষরের stroke ও অনুশীলন data সংরক্ষিত থাকে।|Add, edit and remove hiragana/katakana characters and romaji. Standard stroke and practice data stays intact.|ひらがな・カタカナとローマ字を追加・編集・削除します。標準の筆順と練習データは保持されます。|添加、编辑和删除平假名／片假名字符和罗马字。标准字符的笔顺和练习数据会保留。
Minna no Nihongo-র N5 ও N4—বাংলা অর্থ, কানা, কাঞ্জি, অডিও ও অনুশীলন। তোমার লেভেল বেছে নাও, আজ থেকেই শুরু করো।|Minna no Nihongo N5 and N4 — Bangla meanings, kana, kanji, audio and practice. Choose your level and start today.|みんなの日本語N5・N4 — ベンガル語の意味、かな、漢字、音声、練習。レベルを選んで今日から始めましょう。|《大家的日语》N5 和 N4——孟加拉语意思、假名、汉字、音频和练习。选择级别，今天就开始。
কিয়োটো|Kyoto|京都|京都
টোকিও|Tokyo|東京|东京
টোরি গেট, প্যাগোডা, সাকুরা ও পুরোনো জাপানের শান্ত সৌন্দর্য।|Torii gates, pagodas, sakura and the quiet beauty of old Japan.|鳥居、 pagoda、桜、古き日本の静かな美しさ。|鸟居、宝塔、樱花和古日本的宁静之美。
নিয়ন আলো, ব্যস্ত শিনজুকু ও আধুনিক জাপানের প্রাণকেন্দ্র।|Neon lights, busy Shinjuku and the heart of modern Japan.|ネオン、賑やかな新宿、現代日本の中心。|霓虹灯、繁忙的新宿和现代日本的核心。
ভিডিও {}|Video {}|動画 {}|视频 {}
{} = {} ・ {}টি stroke{}{}|{} = {} · {} strokes{}{}|{} = {} ・ {}画{}{}|{} = {} · {} 笔画{}{}
{} 「{}」এর উচ্চারণ কোনটি?|How is {} 「{}」 pronounced?|{}「{}」の発音はどれ？|{}「{}」怎么读？
{}-তে ‘{}’ কীভাবে লিখবে?|How do you write ‘{}’ in {}?|{}で「{}」をどう書く？|用 {} 怎么写“{}”？
‘{}’ অর্থের কাঞ্জি কোনটি?|Which kanji means ‘{}’?|「{}」という意味の漢字はどれ？|哪个汉字表示“{}”？
‘{}’ উচ্চারণের জাপানি শব্দ কোনটি?|Which Japanese word is pronounced ‘{}’?|「{}」と発音する日本語の単語はどれ？|哪个日语单词读作“{}”？
‘{}’ জাপানি শব্দ কোনটি?|Which is the Japanese word for ‘{}’?|「{}」の日本語の単語はどれ？|哪个是“{}”的日语单词？
「{}」এর Romaji উচ্চারণ কোনটি?|What is the romaji for 「{}」?|「{}」のローマ字はどれ？|「{}」的罗马字怎么写？
「{}」এর বাংলা অর্থ কী?|What does 「{}」 mean in Bangla?|「{}」のベンガル語の意味は？|「{}」的孟加拉语意思是什么？
১০ মিনিট শব্দ|10 minutes of vocabulary|単語10分|10 分钟单词
৫টি কাঞ্জি|5 kanji|漢字5字|5 个汉字
১টি কথোপকথন|1 conversation|会話1つ|1 段会话
৫টি কুইজ|5 quizzes|クイズ5問|5 次测验
টি কাঞ্জি|kanji|漢字|汉字
{}-এর ২৫টি লেসনের প্রশ্ন ・ নিজের গতিতে অনুশীলন করো|Questions from all 25 lessons in {} · practise at your own pace|{}の25レッスンの問題 ・ 自分のペースで練習|{} 的 25 课题目 · 按自己的节奏练习
{}-এর সব লেসন থেকে ৮টি শব্দ ও ৪টি grammar প্রশ্ন — মোট ১২টি। «শুরু করো» চাপলেই প্রশ্ন, অপশন ও ক্রম নতুন করে তৈরি হবে।|Eight vocabulary and four grammar questions from every lesson in {} — 12 in total. Press start to generate fresh questions, options and order.|{}の全レッスンから単語8問と文法4問、合計12問。「始める」で問題・選択肢・順番を新しく作成します。|从 {} 的所有课程中抽取 8 道单词题和 4 道语法题，共 12 题。点击开始即可生成新题目、选项和顺序。
{} মক টেস্ট ・ もぎしけん|{} mock test · もぎしけん|{}模擬試験 ・ もぎしけん|{} 模拟考试 · もぎしけん
লেসন ১–২৫|Lessons 1–25|レッスン1～25|第 1–25 课
মোট {}টি প্রশ্ন ・ সময় {} মিনিট ・ পাস মার্ক {}%|{} questions · {} minutes · pass mark {}%|{}問 ・ {}分 ・ 合格点{}%|{} 道题 · {} 分钟 · 及格分 {}%
কঠিন মোড ・ {}টি প্রশ্ন ・ {} মিনিট|Hard mode · {} questions · {} minutes|ハードモード ・ {}問 ・ {}分|困难模式 · {} 道题 · {} 分钟
কাঞ্জি মাথায় ঢোকানোর ৪ ধাপ ・ おぼえかた|4 steps to remember kanji · おぼえかた|漢字を覚える4ステップ ・ おぼえかた|记汉字四步法 · おぼえかた
কুন/অন পড়া শুনে ৩ বার জোরে বলো — শুধু চোখে নয়, মুখেও।|Listen to the kun/on readings and say them aloud three times — not just with your eyes, but with your voice.|訓読み・音読みを聞いて3回声に出しましょう。目だけでなく口も使います。|听训读和音读并大声说三遍——不仅用眼睛，也用嘴巴。
রিভিশন: আজ → ১০ মিনিট পর → কাল → ৩ দিন পর → ৭ দিন পর। প্রতিবার আগে উত্তর মনে করার চেষ্টা, তারপর দেখো।|Review: today → after 10 minutes → tomorrow → after 3 days → after 7 days. Try to recall the answer before looking each time.|復習：今日 → 10分後 → 明日 → 3日後 → 7日後。毎回答えを見る前に思い出す練習をします。|复习：今天 → 10 分钟后 → 明天 → 3 天后 → 7 天后。每次先尝试回忆答案，再看答案。
«অটো» চাপলে ১ → ২ → ৩ ক্রমে আঁকা দেখাবে।|Press «Auto» to watch the strokes drawn in order 1 → 2 → 3.|«自動»を押すと1 → 2 → 3の順に線が描かれます。|点击«自动»，按 1 → 2 → 3 的顺序演示笔画。
আগে লেসন কুইজ|Lesson quiz first|先にレッスンクイズ|先做课程测验
লেসন ও শব্দ|Lessons and words|レッスンと単語|课程和单词
নাম লিখো|Enter your name|名前を入力してください|请输入你的名字
ছবি সরানো হয়েছে|Photo removed|写真を削除しました|照片已删除
ছবিটি এই ডিভাইসে সংরক্ষিত হয়েছে; ক্লাউড আপলোড ব্যর্থ হয়েছে।|The photo is saved on this device; cloud upload failed.|写真はこの端末に保存されましたが、クラウドへのアップロードに失敗しました。|照片已保存在此设备；云端上传失败。
১২০টি কাঞ্জি|120 kanji|漢字120字|120 个汉字
২৫টি লেসন|25 lessons|25レッスン|25 课
{} শব্দের অর্থ ・ たんごちょう|{} word meanings · たんごちょう|{}単語の意味 ・ たんごちょう|{} 单词含义 · たんごちょう
{}-এর {}টি শব্দ ・ レッスンべつにまなぼう|{} words in {} · learn lesson by lesson|{}の{}単語 ・ レッスンべつにまなぼう|{} 的 {} 个单词 · 按课学习
মোট {}টি শব্দ ・ けんさく / খোঁজো|{} words in total · search|合計{}単語 ・ 検索|共 {} 个单词 · 搜索
Minna no Nihongo-র মতো পাতা ・ বইয়ের ক্রমে অটো-রিডিং|Pages like Minna no Nihongo · auto-read in book order|みんなの日本語のようなページ ・ 本の順で自動読み上げ|像《大家的日语》一样的页面 · 按课本顺序自动朗读
かいのれんしゅうちょう ・ কথোপকথনের বই|Conversation book|会話練習帳・会話の本|会话练习册
れんしゅうへ ・ কুইজ দাও|Go to the quiz|クイズへ|去做测验
শব্দে চাপ = উচ্চারণ ・ ☆ = প্রিয় ・ মোট|Tap a word to hear it · ☆ = favorite · total|単語をタップして発音 ・ ☆ = お気に入り ・ 合計|点击单词听发音 · ☆ = 收藏 · 共
শেষ ・ হোম|Finish · Home|終了 ・ ホーム|完成 · 首页
টি প্রশ্ন ・ সময়|questions · time|問 ・ 時間|道题 · 时间
মিনিট ・ পাস মার্ক|minutes · pass mark|分 ・ 合格点|分钟 · 及格分
Minna no Nihongo {} লেসন {} — শব্দ, বই ও অনুশীলন — Minasan|Minna no Nihongo {} Lesson {} — vocabulary, textbook and practice — Minasan|Minna no Nihongo {}レッスン{} — 単語・教科書・練習 — Minasan|Minna no Nihongo {} 第 {} 课——单词、课本和练习 — Minasan
{}-এর লেসন {}-এর জাপানি শব্দ, কানা, Romaji, বাংলা অর্থ, ব্যাকরণ, কথোপকথন ও কুইজ — Minasan-এ।|{} · Lesson {} — Japanese words, kana, romaji, Bangla meanings, grammar, conversation and quiz on Minasan.|{}・レッスン{} — 日本語単語、かな、ローマ字、ベンガル語の意味、文法、会話、クイズ。|{} · 第 {} 课——日语单词、假名、罗马字、孟加拉语意思、语法、会话和测验。
JLPT {} জাপানি শব্দ — লেসন ১–২৫ — Minasan|JLPT {} Japanese words — Lessons 1–25 — Minasan|JLPT {}日本語単語 — レッスン1～25 — Minasan|JLPT {} 日语单词——第 1–25 课 — Minasan
Minna no Nihongo {}-এর ২৫টি লেসনের শব্দ কানা, Romaji ও বাংলা অর্থসহ দেখো, শোনো ও অনুশীলন করো।|Study, listen to and practise the vocabulary of all 25 Minna no Nihongo {} lessons with kana, romaji and Bangla meanings.|Minna no Nihongo {}の25レッスンの単語をかな・ローマ字・ベンガル語の意味で学習・再生・練習。|学习、收听并练习 Minna no Nihongo {} 25 课单词，包含假名、罗马字和孟加拉语意思。
{}-এ স্বাগতম|Welcome to {}|{}へようこそ|欢迎来到{}
ধাপ ১: Auto-read চালু করো → ধাপ ২: লেসন বাছো → ধাপ ৩: A/B লাইন শুনে শুনে জোরে বলো। Auto-read চালু থাকলে এক かいわ শেষে পরের かいわ; «পুরো বই» চাপলে ২৫টি かいわ একের পর এক শোনা যাবে।|Step 1: turn on auto-read → Step 2: choose a lesson → Step 3: listen to the A/B lines and repeat aloud. With auto-read on, one conversation follows another; press «Whole book» to hear all 25 in sequence.|ステップ1：自動読み上げをオン → ステップ2：レッスンを選択 → ステップ3：A/Bの音声を聞いて声に出して繰り返す。自動読み上げ中は会話を連続再生し、「全編」ですべての25会話を順番に聞けます。|第 1 步：开启自动朗读 → 第 2 步：选择课程 → 第 3 步：听 A/B 对话并大声跟读。开启自动朗读后会连续播放，点击«整本书»即可依次收听全部 25 段会话。
চালু করলে এই বইয়ের শুরু থেকে শেষ পর্যন্ত かいわ অটোমেটিক শোনা যাবে。|Turn this on to hear the conversations from the beginning to the end of the book.|オンにすると、この本の最初から最後まで会話を自動再生します。|开启后将自动播放本书从头到尾的会话。
পরিচয় ও নিজের কথা|Introduction & Identity|はじめまして|自我介绍与身份
এটা, সেটা, ওটা — জিনিস দেখানো|This, That — Kore / Sore / Are|これ・それ・あれ|这个、那个——これ・それ・あれ
জায়গা — এখানে, সেখানে, ওখানে|Places — Koko / Soko / Asoko|ここ・そこ・あそこ|场所——ここ・そこ・あそこ
সময় — এখন কয়টা বাজে?|Time — What Time Is It?|いま なんじですか|时间——现在几点？
যাওয়া-আসা — গন্তব্য ও দিন|Going & Coming — Ikimasu / Kimasu|いきます・きます・かえります|去与来——行く・来る・帰る
প্রতিদিনের কাজ — খাওয়া, পান করা, দেখা|Daily Actions — Tabemasu / Nomimasu|たべます・のみます|日常动作——吃・喝・看
দেওয়া-নেওয়া ও অনুরোধ|Giving & Receiving — Kudasai|ください・あげます・もらいます|给予与接受——请求
বিশেষণ — সুন্দর, বড়, মজার|Adjectives — Kirei, Ookii|な-けいようし・い-けいようし|形容词——きれい・大きい
পছন্দ ও দক্ষতা — পারি, বুঝি, পছন্দ করি|Likes & Skills — Suki, Jouzu, Wakarimasu|すき・じょうず・わかります|喜好与能力——好き・上手・分かる
আছে — মানুষ/প্রাণী বনাম জিনিস|Existence — Imasu / Arimasu|います・あります|存在——人／动物与物品
গণনা — কয়টা, কত দাম|Counting Things — Hitotsu, Futatsu|いくつ・いくら|数量——多少、价格
অতীত কাল ও তুলনা — কোনটা বেশি|Past Tense & Comparison|でした・より・いちばん|过去与比较
চাওয়া — জিনিস চাই, করতে চাই|Wants — Hoshii / ~Tai|ほしい・〜たいです|想要——ほしい・～たい
て-রূপ — অনুরোধ করা|Te-Form — Kudasai, Requests|〜てください|て形——请求
অনুমতি ও নিষেধ — করা যাবে কি?|Permission & Prohibition|〜てもいいです・〜てはいけません|允许与禁止
পরপর কাজ ও ‘করার পর’|Te-Form Sequence & After|〜て、〜てから|て形连续动作与之后
ない-রূপ — করতে হবে, কোরো না|Nai-Form — Must Do / Don't|〜なければなりません・〜ないでください|ない形——必须与不要
অভিধান রূপ — পারা ও শখ|Dictionary Form — Can Do / Hobby|こと・〜ことができる|字典形——能力与爱好
た-রূপ — অভিজ্ঞতা ও উদাহরণ দেওয়া|Ta-Form — Experience & Listing|〜たことがある・〜たり|た形——经历与列举
সাধারণ/বন্ধুসুলভ রূপ — Plain Form|Plain Form — Casual Speech|ふつうけい|普通形——随意表达
মতামত ও উদ্ধৃতি — মনে করি, বলেছে|Opinions & Quotes — To Omoimasu|〜と おもいます・〜と いいました|观点与引用——と思う・と言う
Noun-এর বর্ণনা — যে লোকটা..., যে বইটা...|Noun Modification — Clauses|めいし しゅうしょく|名词修饰——定语从句
যখন... — সময় ও শর্তের বাক্য|When... — Toki / Ikeba|〜とき・〜と|当……时——とき・条件
উপকারের দেওয়া-নেওয়া — করে দেওয়া/পাওয়া|Giving & Receiving — Favor Verbs|〜てあげます・〜てもらいます・〜てくれます|授受关系——帮忙与接受
শর্ত — যদি... তাহলে, এমনকি হলেও|Conditionals — Tara / Ba / Demo|〜たら・〜ば・〜ても|条件——たら・ば・ても
সম্ভাব্য রূপ — করতে পারা (সংক্ষিপ্ত)|Potential Form — Dekiru|かのうけい|可能形——能做
ইচ্ছা রূপ — চলো করি / করব ভাবছি|Volitional Form — Let's / I'll|いこうけい|意向形——让我们做／我要做
সকর্মক ও অকর্মক — দরজা খোলা বনাম খুলে যাওয়া|Transitive & Intransitive Verbs|じどうし・たどうし|自动词与他动词
〜ている — চলমান কাজ ও অবস্থা|Te-Iru — Ongoing & States|〜ています|ている——进行与状态
কর্মবাচ্য — করা হলো / হয়েছি|Passive Form — Ukemi|うけみけい|被动形——受身
প্রযোজক রূপ — করানো|Causative Form — Saseru|しえきけい|使役形——让／使
শর্ত — 〜ば ও 〜なら|Conditional Ba & Nara|〜ば・〜なら|条件——ば・なら
আদেশ ও কঠোর নিষেধ — যাও! যেয়ো না!|Imperative & Prohibitive|めいれいけい・きんしけい|命令与禁止
সম্মানসূচক ভাষা — কেইগো|Keigo — Honorific & Humble|けいご|敬语——尊敬与谦让
〜てしまう — করে ফেলা / আফসোস|Te Shimau — Done / Regret|〜てしまう|てしまう——完成与遗憾
〜そう — দেখে মনে হয় / শুনেছি|Sou Da — Appearance & Hearsay|〜そうだ|そう——样态与传闻
〜ように — যাতে / মতো করে / হয়ে ওঠা|You Ni — Purpose & Change|〜ように|ように——目的与变化
পরামর্শ — 〜ほうがいい|Hou Ga Ii — Advice|〜ほうがいい|ほうがいい——建议
একসাথে দুই কাজ — 〜ながら|Nagara & Tsutsu — While Doing|〜ながら|ながら——同时做两件事
হলেও / না হলেও — 〜ても|Te Mo / Nakute Mo — Even If|〜ても・〜なくても|ても・なくても——即使
হওয়ার কথা / কারণ — はず・わけ|Hazu & Wake — Expectation & Reason|〜はず・〜わけ|はず・わけ——应该与理由
মনে হয় / নাকি — らしい・ようだ|Rashii & You Da — Seems / Rumor|〜らしい・〜ようだ|らしい・ようだ——好像与传闻
আগে / পরে / মাঝে — সময়ের সম্পর্ক|Mae Ni / Te Kara / Aida Ni|まえに・てから・あいだに|之前／之后／期间
শুধুই / সত্ত্বেও — ばかり・のに|Bakari & Noni — Only / Despite|〜ばかり・〜のに|ばかり・のに——只／尽管
হয়তো — অনিশ্চয়তা|Kamo Shirenai & Darou|〜かもしれない・だろう|かもしれない・だろう——也许
না করে — 〜ずに・〜ないで|Zu Ni / Nai De — Without Doing|〜ずに・〜ないで|ずに・ないで——不做
করে রাখা আছে — 〜てある・〜ておく|Te Aru & Te Oku — Prepared States|〜てある・〜ておく|てある・ておく——准备状态
তুলনার গভীর রূপ — ほど・くらい|Comparative Advanced — Hodo / Kurai|〜ほど・〜くらい|比较——ほど・くらい
দেওয়া-নেওয়ার সম্মান রূপ|Giving/Receiving Advanced — Sashiageru|さしあげる・いただく・くださる|授受敬语——さしあげる等
N4 রিভিউ — মিশ্র গ্রামার ও JLPT প্রস্তুতি|N4 Review — Mixed Patterns & JLPT Prep|ふくしゅう|N4复习——综合语法与JLPT准备
দিন|days|日|天`;

const languages = ['en', 'ja', 'zh'];
const dictionaries = { en: {}, ja: {}, zh: {} };
const templates = { en: [], ja: [], zh: [] };
const seen = new Set();
for (const line of RAW.split('\n')) {
  const [bn, en, ja, zh] = line.split('|');
  if (!bn || !en || !ja || !zh || seen.has(bn)) continue;
  seen.add(bn);
  const values = { en, ja, zh };
  for (const lang of languages) {
    dictionaries[lang][bn] = values[lang];
    if (bn.includes('{}')) templates[lang].push([bn, values[lang]]);
  }
}
for (const lang of languages) {
  templates[lang].sort((a, b) => b[0].length - a[0].length);
}

const SEO_PHRASES = {
  en: {
    "Minasan みなさん — বাংলা থেকে জাপানি | N5 & N4": "Minasan みなさん — Japanese from Bangla | N5 & N4",
    "Minna no Nihongo-র N5 ও N4 জাপানি শেখো বাংলায় — ২,৬৯২টি শব্দ, ১২০টি N5 কাঞ্জি, কানা, টেক্সটবুক, কথোপকথন, অটো-রিডিং ও কুইজ।": "Learn Minna no Nihongo N5 and N4 in Bangla — 2,692 words, 120 N5 kanji, kana, textbook, conversations, auto-read and quizzes.",
    "Minna no Nihongo N5-এর ১২০টি কাঞ্জি — অর্থ, পড়া ও Stroke Order | Minasan": "Minna no Nihongo N5: 120 kanji — meanings, readings and stroke order | Minasan",
    "N5-এর ১২০টি কাঞ্জি ধারাবাহিকভাবে শিখো — বাংলা অর্থ, কুন/অন পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।": "Learn 120 N5 kanji in sequence with Bangla meanings, kun/on readings, memory aids, stroke order, handwriting practice and examples.",
    "N5 ও N4 কাঞ্জি — Stroke order ও লেখা অনুশীলন | Minasan": "N5 & N4 kanji — stroke order and handwriting practice | Minasan",
    "Minna no Nihongo-র ১২০টি N5 কাঞ্জিসহ বাংলা অর্থ, পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।": "Bangla meanings, readings, memory aids, stroke order, handwriting practice and examples for the 120 N5 kanji in Minna no Nihongo.",
    "Minna no Nihongo কথোপকথনের বই — Auto-read | Minasan": "Minna no Nihongo conversation book — auto-read | Minasan",
    "N5 ও N4-এর ৫০টি কথোপকথন জাপানি, Romaji ও বাংলাসহ শুনো। Auto-read একের পর এক পুরো বই পড়বে।": "Listen to all 50 N5 and N4 conversations in Japanese, romaji and Bangla. Auto-read plays the entire book one conversation after another.",
    "N5 ও N4 জাপানি শব্দ — লেসন অনুযায়ী বাংলা অর্থ | Minasan": "N5 & N4 Japanese words by lesson with Bangla meanings | Minasan",
    "Minna no Nihongo-র ১–৫০ লেসনের ২,৬৯২টি জাপানি শব্দের Romaji ও বাংলা অর্থ খুঁজো ও শোনো।": "Search and listen to the romaji and Bangla meanings of 2,692 Japanese words from Minna no Nihongo Lessons 1–50.",
    "Minna no Nihongo টেক্সটবুক — 文型・例文・会話 | Minasan": "Minna no Nihongo textbook — 文型・例文・会話 | Minasan",
    "জাপানি শব্দের বইয়ে文型, 例文, 会話, ব্যাকরণ ও অনুশীলন — বাংলা ও জাপানি ভাষায়।": "Vocabulary, sentence patterns, examples, conversations, grammar and practice in one Japanese textbook.",
    "হিরাগানা ও কাতাকানা — Stroke order ও হাতে লেখা | Minasan": "Hiragana and Katakana — stroke order and handwriting | Minasan",
    "হিরাগানা ও কাতাকানা দেখো, stroke order অনুশীলন করো এবং আঙুল দিয়ে সরাসরি লেখো।": "Study hiragana and katakana, practise stroke order and draw directly with your finger.",
    "জাপানি কুইজ — N5 ও N4 অনুশীলন | Minasan": "Japanese quiz — N5 and N4 practice | Minasan",
    "প্রতিবার নতুন জাপানি শব্দ, কাঞ্জি ও ব্যাকরণের প্রশ্নে নিজেকে যাচাই করো।": "Test yourself with fresh Japanese vocabulary, kanji and grammar questions every time.",
    "JLPT N5 ও N4 মক টেস্ট | Minasan": "JLPT N5 and N4 mock test | Minasan",
    "কাঞ্জি, শব্দ ও ব্যাকরণ মিলিয়ে ৩০টি কঠিন প্রশ্নের ৩০ মিনিটের টাইমড জাপানি মক টেস্ট দাও।": "Take a timed 30-minute Japanese mock test with 30 hard kanji, vocabulary and grammar questions.",
    "জাপানি ব্যাকরণ — সহজ বাংলা নোট | Minasan": "Japanese grammar — easy Bangla notes | Minasan",
    "Minna no Nihongo-র জাপানি ব্যাকরণ সহজ বাংলায় পড়ো ও শোনো।": "Read and listen to Minna no Nihongo Japanese grammar explained in easy Bangla.",
    "জাপানি ফ্ল্যাশকার্ড | Minasan": "Japanese flashcards | Minasan",
    "N5 ও N4 জাপানি শব্দ ফ্ল্যাশকার্ডে মনে করো।": "Memorise N5 and N4 Japanese words with flashcards.",
    "জাপানি লেসন — শব্দ, ব্যাকরণ ও কুইজ | Minasan": "Japanese lesson — words, grammar and quiz | Minasan",
    "Minna no Nihongo লেসনের শব্দ, বাক্য, কথোপকথন ও অনুশীলন এক জায়গায়।": "Minna no Nihongo lesson vocabulary, sentences, conversations and practice in one place.",
    "অ্যাকাউন্ট — Minasan": "Account — Minasan",
    "ঐচ্ছিক Google বা ইমেইল লগইনে প্রগ্রেস ক্লাউডে সংরক্ষণ করো। লগইন ছাড়াই সব পড়া যাবে।": "Optionally save progress to the cloud with Google or email sign-in. You can also learn without signing in.",
    "আমার প্রোফাইল — Minasan": "My profile — Minasan",
    "নাম, প্রোফাইল ছবি, অ্যাপের ভাষা ও জাপান গন্তব্য পরিবর্তন করো।": "Change your name, profile photo, app language and Japan destination.",
    "Minasan অ্যাডমিন": "Minasan admin",
  },
  ja: {
    "Minasan みなさん — বাংলা থেকে জাপানি | N5 & N4": "Minasan みなさん — ベンガル語から日本語へ | N5 & N4",
    "Minna no Nihongo-র N5 ও N4 জাপানি শেখো বাংলায় — ২,৬৯২টি শব্দ, ১২০টি N5 কাঞ্জি, কানা, টেক্সটবুক, কথোপকথন, অটো-রিডিং ও কুইজ।": "みんなの日本語N5・N4をベンガル語で学習 — 2,692単語、N5漢字120字、かな、教科書、会話、自動読み上げ、クイズ。",
    "Minna no Nihongo N5-এর ১২০টি কাঞ্জি — অর্থ, পড়া ও Stroke Order | Minasan": "Minna no Nihongo N5の漢字120字 — 意味・読み・筆順 | Minasan",
    "N5-এর ১২০টি কাঞ্জি ধারাবাহিকভাবে শিখো — বাংলা অর্থ, কুন/অন পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।": "N5漢字120字を順番に学習 — ベンガル語の意味、訓・音読み、覚え方、筆順、手書き、例。",
    "N5 ও N4 কাঞ্জি — Stroke order ও লেখা অনুশীলন | Minasan": "N5・N4漢字 — 筆順と手書き練習 | Minasan",
    "Minna no Nihongo-র ১২০টি N5 কাঞ্জিসহ বাংলা অর্থ, পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।": "みんなの日本語N5漢字120字の意味、読み、覚え方、筆順、手書き、例。",
    "Minna no Nihongo কথোপকথনের বই — Auto-read | Minasan": "Minna no Nihongo会話の本 — 自動読み上げ | Minasan",
    "N5 ও N4-এর ৫০টি কথোপকথন জাপানি, Romaji ও বাংলাসহ শুনো। Auto-read একের পর এক পুরো বই পড়বে।": "N5・N4の会話50本を日本語・ローマ字・ベンガル語で聞けます。自動読み上げで一冊を通して再生します。",
    "N5 ও N4 জাপানি শব্দ — লেসন অনুযায়ী বাংলা অর্থ | Minasan": "N5・N4日本語単語 — レッスン別のベンガル語の意味 | Minasan",
    "Minna no Nihongo-র ১–৫০ লেসনের ২,৬৯২টি জাপানি শব্দের Romaji ও বাংলা অর্থ খুঁজো ও শোনো।": "みんなの日本語1～50課の2,692単語をローマ字とベンガル語の意味で検索・再生。",
    "Minna no Nihongo টেক্সটবুক — 文型・例文・会話 | Minasan": "Minna no Nihongo教科書 — 文型・例文・会話 | Minasan",
    "জাপানি শব্দের বইয়ে文型, 例文, 会話, ব্যাকরণ ও অনুশীলন — বাংলা ও জাপানি ভাষায়।": "単語・文型・例文・会話・文法・練習を一冊に収録した日本語教科書。",
    "হিরাগানা ও কাতাকানা — Stroke order ও হাতে লেখা | Minasan": "ひらがな・カタカナ — 筆順と手書き | Minasan",
    "হিরাগানা ও কাতাকানা দেখো, stroke order অনুশীলন করো এবং আঙুল দিয়ে সরাসরি লেখো।": "ひらがな・カタカナを学び、筆順を練習し、指で直接書きましょう。",
    "জাপানি কুইজ — N5 ও N4 অনুশীলন | Minasan": "日本語クイズ — N5・N4練習 | Minasan",
    "প্রতিবার নতুন জাপানি শব্দ, কাঞ্জি ও ব্যাকরণের প্রশ্নে নিজেকে যাচাই করো।": "毎回新しい単語・漢字・文法問題で実力を確認しましょう。",
    "JLPT N5 ও N4 মক টেস্ট | Minasan": "JLPT N5・N4模擬試験 | Minasan",
    "কাঞ্জি, শব্দ ও ব্যাকরণ মিলিয়ে ৩০টি কঠিন প্রশ্নের ৩০ মিনিটের টাইমড জাপানি মক টেস্ট দাও।": "漢字・単語・文法を合わせた難しい30問、30分の日本語模擬試験。",
    "জাপানি ব্যাকরণ — সহজ বাংলা নোট | Minasan": "日本語文法 — やさしいベンガル語ノート | Minasan",
    "Minna no Nihongo-র জাপানি ব্যাকরণ সহজ বাংলায় পড়ো ও শোনো।": "みんなの日本語の文法をやさしいベンガル語で読んで聞きましょう。",
    "জাপানি ফ্ল্যাশকার্ড | Minasan": "日本語単語カード | Minasan",
    "N5 ও N4 জাপানি শব্দ ফ্ল্যাশকার্ডে মনে করো।": "単語カードでN5・N4の日本語単語を覚えましょう。",
    "জাপানি লেসন — শব্দ, ব্যাকরণ ও কুইজ | Minasan": "日本語レッスン — 単語・文法・クイズ | Minasan",
    "Minna no Nihongo লেসনের শব্দ, বাক্য, কথোপকথন ও অনুশীলন এক জায়গায়।": "みんなの日本語レッスンの単語・文・会話・練習を一か所に。",
    "অ্যাকাউন্ট — Minasan": "アカウント — Minasan",
    "ঐচ্ছিক Google বা ইমেইল লগইনে প্রগ্রেস ক্লাউডে সংরক্ষণ করো। লগইন ছাড়াই সব পড়া যাবে।": "Googleまたはメールのサインインで進捗をクラウド保存できます。サインインせずに学習もできます。",
    "আমার প্রোফাইল — Minasan": "マイプロフィール — Minasan",
    "নাম, প্রোফাইল ছবি, অ্যাপের ভাষা ও জাপান গন্তব্য পরিবর্তন করো।": "名前、プロフィール写真、アプリの言語、日本の目的地を変更できます。",
    "Minasan অ্যাডমিন": "Minasan 管理画面",
  },
  zh: {
    "Minasan みなさん — বাংলা থেকে জাপানি | N5 & N4": "Minasan みなさん — 从孟加拉语学日语 | N5 & N4",
    "Minna no Nihongo-র N5 ও N4 জাপানি শেখো বাংলায় — ২,৬৯২টি শব্দ, ১২০টি N5 কাঞ্জি, কানা, টেক্সটবুক, কথোপকথন, অটো-রিডিং ও কুইজ।": "通过孟加拉语学习 Minna no Nihongo N5 和 N4——2,692 个单词、120 个 N5 汉字、假名、课本、会话、自动朗读和测验。",
    "Minna no Nihongo N5-এর ১২০টি কাঞ্জি — অর্থ, পড়া ও Stroke Order | Minasan": "Minna no Nihongo N5 的 120 个汉字——含义、读音和笔顺 | Minasan",
    "N5-এর ১২০টি কাঞ্জি ধারাবাহিকভাবে শিখো — বাংলা অর্থ, কুন/অন পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।": "按顺序学习 120 个 N5 汉字——孟加拉语含义、训读／音读、记忆技巧、笔顺、手写和例句。",
    "N5 ও N4 কাঞ্জি — Stroke order ও লেখা অনুশীলন | Minasan": "N5 和 N4 汉字——笔顺和书写练习 | Minasan",
    "Minna no Nihongo-র ১২০টি N5 কাঞ্জিসহ বাংলা অর্থ, পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।": "Minna no Nihongo 的 120 个 N5 汉字的孟加拉语含义、读音、记忆技巧、笔顺、手写和例句。",
    "Minna no Nihongo কথোপকথনের বই — Auto-read | Minasan": "Minna no Nihongo 会话书——自动朗读 | Minasan",
    "N5 ও N4-এর ৫০টি কথোপকথন জাপানি, Romaji ও বাংলাসহ শুনো। Auto-read একের পর এক পুরো বই পড়বে।": "用日语、罗马字和孟加拉语收听 N5 和 N4 的 50 段会话。自动朗读会逐段播放整本书。",
    "N5 ও N4 জাপানি শব্দ — লেসন অনুযায়ী বাংলা অর্থ | Minasan": "N5 和 N4 日语单词——按课查看孟加拉语含义 | Minasan",
    "Minna no Nihongo-র ১–৫০ লেসনের ২,৬৯২টি জাপানি শব্দের Romaji ও বাংলা অর্থ খুঁজো ও শোনো।": "搜索并收听 Minna no Nihongo 第 1–50 课 2,692 个日语单词的罗马字和孟加拉语含义。",
    "Minna no Nihongo টেক্সটবুক — 文型・例文・会話 | Minasan": "Minna no Nihongo 课本——文型・例文・会話 | Minasan",
    "জাপানি শব্দের বইয়ে文型, 例文, 会話, ব্যাকরণ ও অনুশীলন — বাংলা ও জাপানি ভাষায়।": "集单词、句型、例句、会话、语法和练习于一体的日语课本。",
    "হিরাগানা ও কাতাকানা — Stroke order ও হাতে লেখা | Minasan": "平假名和片假名——笔顺和手写 | Minasan",
    "হিরাগানা ও কাতাকানা দেখো, stroke order অনুশীলন করো এবং আঙুল দিয়ে সরাসরি লেখো।": "学习平假名和片假名，练习笔顺，用手指直接书写。",
    "জাপানি কুইজ — N5 ও N4 অনুশীলন | Minasan": "日语测验——N5 和 N4 练习 | Minasan",
    "প্রতিবার নতুন জাপানি শব্দ, কাঞ্জি ও ব্যাকরণের প্রশ্নে নিজেকে যাচাই করো।": "每次用全新的日语单词、汉字和语法题目检验自己。",
    "JLPT N5 ও N4 মক টেস্ট | Minasan": "JLPT N5 和 N4 模拟考试 | Minasan",
    "কাঞ্জি, শব্দ ও ব্যাকরণ মিলিয়ে ৩০টি কঠিন প্রশ্নের ৩০ মিনিটের টাইমড জাপানি মক টেস্ট দাও।": "参加 30 分钟限时日语模拟考试，包含 30 道汉字、单词和语法难题。",
    "জাপানি ব্যাকরণ — সহজ বাংলা নোট | Minasan": "日语语法——简单孟加拉语笔记 | Minasan",
    "Minna no Nihongo-র জাপানি ব্যাকরণ সহজ বাংলায় পড়ো ও শোনো।": "用简单孟加拉语阅读和收听 Minna no Nihongo 日语语法。",
    "জাপানি ফ্ল্যাশকার্ড | Minasan": "日语抽认卡 | Minasan",
    "N5 ও N4 জাপানি শব্দ ফ্ল্যাশকার্ডে মনে করো।": "用抽认卡记住 N5 和 N4 日语单词。",
    "জাপানি লেসন — শব্দ, ব্যাকরণ ও কুইজ | Minasan": "日语课程——单词、语法和测验 | Minasan",
    "Minna no Nihongo লেসনের শব্দ, বাক্য, কথোপকথন ও অনুশীলন এক জায়গায়।": "Minna no Nihongo 课程的单词、句子、会话和练习集中在一处。",
    "অ্যাকাউন্ট — Minasan": "账户 — Minasan",
    "ঐচ্ছিক Google বা ইমেইল লগইনে প্রগ্রেস ক্লাউডে সংরক্ষণ করো। লগইন ছাড়াই সব পড়া যাবে।": "可选择通过 Google 或邮箱登录将进度保存到云端，也可以不登录直接学习。",
    "আমার প্রোফাইল — Minasan": "我的资料 — Minasan",
    "নাম, প্রোফাইল ছবি, অ্যাপের ভাষা ও জাপান গন্তব্য পরিবর্তন করো।": "更改你的姓名、头像、应用语言和日本目的地。",
    "Minasan অ্যাডমিন": "Minasan 管理面板",
  },
};
const specialPhrases = {
  en: {
    'জাপানি শেখার\nনতুন অভিজ্ঞতা।': 'Learn Japanese\nA new experience.',
    '`.env`-এর URL ও anon key ঠিক করে আবার build করো। অ্যাপটি এখন লোকাল মোডে চলছে।': 'Fix the URL and anon key in `.env` and rebuild. The app is now in local mode.',
    '`/foisal420` জানা মানেই database admin হওয়া নয়। আগে একটি Supabase account-এ sign in করুন।': 'Knowing `/foisal420` does not make you a database admin. Sign in to a Supabase account first.',
    'এই মুহূর্তে প্রশ্ন তৈরি করা যায়নি। আবার চেষ্টা করো。': 'Questions could not be generated right now. Please try again.',
  },
  ja: {
    'জাপানি শেখার\nনতুন অভিজ্ঞতা।': '日本語学習\n新しい体験。',
    '`.env`-এর URL ও anon key ঠিক করে আবার build করো। অ্যাপটি এখন লোকাল মোডে চলছে।': '`.env`のURLとanon keyを修正して再ビルドしてください。現在はローカルモードです。',
    '`/foisal420` জানা মানেই database admin হওয়া নয়। আগে একটি Supabase account-এ sign in করুন।': '`/foisal420`を知っているだけではデータベース管理者にはなれません。先にSupabaseアカウントでサインインしてください。',
    'এই মুহূর্তে প্রশ্ন তৈরি করা যায়নি। আবার চেষ্টা করো。': '現在問題を作成できません。もう一度お試しください。',
  },
  zh: {
    'জাপানি শেখার\nনতুন অভিজ্ঞতা।': '学习日语\n全新体验。',
    '`.env`-এর URL ও anon key ঠিক করে আবার build করো। অ্যাপটি এখন লোকাল মোডে চলছে।': '请修正 `.env` 中的 URL 和 anon key 并重新构建。应用目前处于本地模式。',
    '`/foisal420` জানা মানেই database admin হওয়া নয়। আগে একটি Supabase account-এ sign in করুন।': '知道 `/foisal420` 并不代表你是数据库管理员。请先登录 Supabase 账户。',
    'এই মুহূর্তে প্রশ্ন তৈরি করা যায়নি। আবার চেষ্টা করো。': '暂时无法生成题目。请重试。',
  },
};
for (const lang of languages) Object.assign(specialPhrases[lang], SEO_PHRASES[lang]);
for (const lang of languages) Object.assign(dictionaries[lang], specialPhrases[lang]);

export const LANGUAGE_OPTIONS = [
  { id: 'bn', native: 'বাংলা', english: 'Bangla', sample: 'আমি জাপানি শিখছি' },
  { id: 'en', native: 'English', english: 'English', sample: 'I am learning Japanese' },
  { id: 'ja', native: '日本語', english: 'Japanese', sample: '私は日本語を学んでいます' },
  { id: 'zh', native: '中文', english: 'Chinese', sample: '我正在学习日语' },
];

const digitMaps = {
  en: { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' },
  ja: { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' },
  zh: { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' },
};

function convertDigits(text, lang) {
  if (lang === 'bn') return text;
  const map = digitMaps[lang];
  return text.replace(/[০-৯]/g, (digit) => map[digit] || digit);
}

function applyTemplate(source, template, target, lang = 'bn') {
  const parts = template.split('{}');
  if (parts.length < 2 || !source.startsWith(parts[0])) return null;
  const values = [];
  let rest = source.slice(parts[0].length);
  for (let index = 1; index < parts.length; index += 1) {
    const part = parts[index];
    if (!part) {
      values.push(rest);
      rest = '';
      break;
    }
    const found = rest.indexOf(part);
    if (found < 0) return null;
    values.push(translateText(rest.slice(0, found), lang));
    rest = rest.slice(found + part.length);
  }
  if (rest) return null;
  let index = 0;
  return target.replace(/\{\}/g, () => values[index++] || '');
}

export function translateText(value, lang = 'bn') {
  if (typeof value !== 'string' || !value || lang === 'bn') return value;
  const leading = value.match(/^\s*/)?.[0] || '';
  const trailing = value.match(/\s*$/)?.[0] || '';
  const source = value.slice(leading.length, value.length - trailing.length || undefined);
  if (!source) return value;
  let translated = dictionaries[lang][source];
  if (!translated) {
    for (const [template, target] of templates[lang]) {
      translated = applyTemplate(source, template, target, lang);
      if (translated) break;
    }
  }
  if (!translated && source.includes(' ・ ')) {
    const [head, ...rest] = source.split(' ・ ');
    if (dictionaries[lang][head]) translated = dictionaries[lang][head] + ' ・ ' + rest.join(' ・ ');
  }
  return leading + convertDigits(translated || source, lang) + trailing;
}

export function hasTranslation(value, lang) {
  if (lang === 'bn' || typeof value !== 'string') return true;
  const clean = value.trim();
  return Boolean(dictionaries[lang][clean] || templates[lang].some(([template]) => applyTemplate(clean, template, template)));
}
