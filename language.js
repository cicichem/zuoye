'use strict';
(() => {
const dictionary=new Map();
function group(zh,en){
 const keys=zh.split('|'),values=en.split('|');
 if(keys.length!==values.length)throw Error('Invalid language catalog: '+keys[0]);
 keys.forEach((k,i)=>dictionary.set(k,values[i]));
}
group('收藏每一次搭建的可能|查看全部套装|今日使用额度|已使用额度|照片保存失败，请重试。','Possibilities in every build|View all sets|Daily allowance|Allowance used|Could not save the photo. Try again.');
group('模拟数据','Demo data');
group('灰色|多色|城堡|建筑|1 套 · 模拟数据','Grey|Multicolour|Castle|Building|1 set · Demo data');
group('我的作品命名|创建作品|编辑作品信息|保存失败，请重试。|√ 已成功保存','Name my project|Create project|Edit project information|Could not save. Try again.|√ Saved successfully');
group('创作对话|说说你的想法|规则操作台|接收 → 反应规则 → 反应|接收|反应规则|即刻反应|反应|超声波传感器|作品启动|预览规则|应用规则|尚未应用|硬件详情|关闭硬件详情|等待时间（秒）|选择情景|暂停 / 继续|语音输入|反应等待时间（秒）|拖动或滚动调整等待秒数|正在预览|已停止|本机预览 · 等待设备连接|等待距离感应|规则已就绪 · 连接设备后感应|0 秒为即刻反应。计时由当前页面执行，页面需要保持打开。|你好！告诉我，你想让积木怎样发光、发声？例如：靠近 10 厘米，等 5 秒后亮蓝灯。','Creative chat|Tell me your idea|Rule workspace|Receive → Timing → Respond|Receive|Timing rule|React immediately|Respond|Ultrasonic sensor|Project starts|Preview rule|Apply rule|Not applied|Hardware details|Close hardware details|Wait time (seconds)|Choose a scene|Pause / Resume|Voice input|Reaction delay (seconds)|Drag or scroll to adjust seconds|Previewing|Stopped|Local preview · Connect a device|Waiting for proximity|Ready · Connect a device to sense proximity|0 seconds reacts immediately. This page runs the timer and needs to stay open.|Hello! How would you like your bricks to light up or make sounds? Try: within 10 cm, wait 5 seconds, then turn blue.');
group('硬件设置|反应硬件|整理节点|按住拖动调整节点位置，或按方向键微调','Hardware settings|Output hardware|Arrange nodes|Drag to move the node, or use arrow keys');
group('麦克风|等待 / 即刻反应|切换感应节点硬件|切换反应规则节点硬件|切换反应节点硬件|感应灵敏度|实时音量|未启动麦克风|麦克风接收中|硬件详情 · 麦克风|使用当前设备的麦克风接收声音。点击应用规则后启动。|硬件已切换，请重新应用规则|正在请求麦克风权限|等待麦克风感应|当前浏览器不支持麦克风输入|麦克风未启用，请检查权限后重试','Microphone|Wait / React immediately|Switch sensor hardware|Switch timing node hardware|Switch response hardware|Sensitivity|Live volume|Microphone inactive|Microphone listening|Hardware details · Microphone|Use this device’s microphone. Apply the rule to start listening.|Hardware changed. Apply the rule again.|Requesting microphone access|Waiting for microphone input|Microphone input is unavailable in this browser|Microphone unavailable. Check permissions and try again.');
group('切换硬件模式|感应 · 超声波传感器|感应 · 麦克风|感应 · 作品启动|规则 · 等待 / 即刻反应|规则 · 麦克风|反应 · 灯光|反应 · 声音|反应 · 声光组合','Switch hardware mode|Input · Ultrasonic sensor|Input · Microphone|Input · Project starts|Rule · Wait / React immediately|Rule · Microphone|Output · Light|Output · Sound|Output · Light & sound');
group('切换光、声、声光模式|切换模式 · 灯光|切换模式 · 声音|切换模式 · 声光组合|实时距离 · 等待设备回传','Switch light, sound or combined mode|Switch mode · Light|Switch mode · Sound|Switch mode · Light & sound|Live distance · Awaiting device data');
group('请先生成规则','Generate a rule first');
group('输入方式|语音输入|文字输入|按住说话|松开发送 · 上滑取消|把你的创意说给我听|按住说话，松开发送，上滑取消|正在准备麦克风…|松开取消发送|松开发送 · 上滑取消|正在转成文字…|已发送，可以继续说|已取消，按住可以重新说|播放语音|暂停语音|语音消息|语音已录下，文字识别暂不可用|未录到声音，请按住重试|当前浏览器无法使用麦克风，请切换文字输入|麦克风未启用，请检查权限或切换文字输入|语音已录下，暂时未能转成文字。可以切换文字输入补充你的想法。','Input mode|Voice input|Text input|Hold to talk|Release to send · Slide up to cancel|Tell me your creative idea|Hold to talk, release to send, slide up to cancel|Preparing microphone…|Release to cancel|Release to send · Slide up to cancel|Transcribing…|Sent. Keep talking when ready.|Cancelled. Hold to try again.|Play voice message|Pause voice message|Voice message|Audio recorded. Transcription unavailable.|No audio captured. Hold to try again.|Microphone unavailable. Use text input.|Check microphone permission or use text input.|Audio recorded, but transcription is unavailable. You can add your idea using text input.');
group('首页|我的|家长模式|未连接|连接设备|关灯并断开|超能力实验室|用灯光和声音，搭建你的积木作品。|进入实验室|积木工作室|创作者昵称|访客|在这台设备上记住昵称|作品保存在当前浏览器中。|系统语言','Home|My studio|Parent mode|Offline|Connect device|Switch off & disconnect|Superpower Lab|Build with bricks, light and sound.|Enter the lab|Brick workshop|Creator nickname|Guest|Remember my nickname on this device|Your projects are saved in this browser.|System language');
group('工作台|控制台|情景控制|设备状态|灯光|声音|声光组合|作品信息|未命名作品|返回首页|保存|新建作品|我的积木库|我的作品集|自定义规则|规则编辑|灯效预览|快捷控制|触发条件|规则颜色|灯光动作|感应距离|规则编辑器|组合规则|自然语言','Workbench|Controls|Scenes|Device status|Light|Sound|Light & sound|Project details|Untitled project|Back to home|Save|New project|Brick inventory|Project album|Custom rules|Edit rules|Light preview|Quick controls|Trigger|Rule colour|Light effect|Sensor range|Rule editor|Rule builder|Describe a rule');
group('想让灯光怎样变化？|Enter 生成预览，Shift＋Enter 换行。|我要消防车的灯光|距离5cm感应到蓝色呼吸|亮红色的灯|一直执行|持续执行|距离感应|距离阈值（cm）|颜色|动作|常亮|闪烁|呼吸|距离 2–100cm，距离≤阈值时执行。|应用组合规则|常用动作，直接执行。|持续亮灯|持续闪烁|恢复感应|关灯','How should the light change?|Enter to preview. Shift + Enter for a new line.|Fire engine lights|Blue pulse within 5 cm|Steady red light|Always on|Continuous|Proximity|Threshold (cm)|Colour|Effect|steady|flash|pulse|Set a threshold from 2–100 cm. Triggers at or below this distance.|Apply rule|Run an action directly.|Steady light|Continuous flash|Resume sensing|Lights off');
group('红色|绿色|蓝色|黄色|紫色|青色|白色|橙色|黑色','Red|Green|Blue|Yellow|Purple|Cyan|White|Orange|Black');
group('选择情景后会暂停距离感应；点击「恢复感应」继续设备中保存的规则。|小灯效果演示|未连接设备，也能先试试看。|暂停|模拟预览|组合规则预览|演示预设|自定义预览|演示颜色|关闭|仅演示颜色与灯效，不发送设备指令；实际灯光以设备回报为准。|灯光场景|选择情景可预览灯效，连接设备后即可应用。|4 类情景 / 36 个预设','Selecting a scene pauses sensing. Use Resume sensing to restore the device rule.|Light simulator|Preview effects offline.|Pause|Simulation|Rule simulation|Preview preset|Custom preview|Preview colour|Off|Local simulation. Device feedback shows the actual light state.|Light scenes|Preview a scene. Connect a device to apply it.|4 groups / 36 presets');
group('硬件实时反馈|实时距离|等待设备回传|感应阈值|设备保存的阈值|LED 状态|最近一次设备回报|等待设备连接|未收到数据|灯泡显示最近回报，不模拟硬件闪烁。|已保存的感应规则|感应颜色|离开范围后|连接后自动查询感应规则。|通信记录|真实发送、设备回报与错误信息。|清空记录|等待连接设备|连接后可应用自定义规则，或点击情景直接执行。|重试|灯光状态，以设备回报为准。|当前模式|当前颜色','Live hardware feedback|Live distance|Awaiting device feedback|Sensor threshold|Saved on the device|LED status|Last device report|Waiting for connection|No data received|The indicator reflects the last device report.|Saved sensor rule|Sensor colour|Outside range|The rule is read automatically on connection.|Communication log|Commands, device responses and errors.|Clear log|Waiting for a device|Connect to apply rules or run a scene.|Retry|Light status from the device.|Current mode|Current colour');
group('星光铃|小火车|海浪|庆祝号角|消防警笛|警车巡逻|火箭出发|飞机起航|森林清晨|细雨滴答|溪流潺潺|篝火噼啪|魔法咒语|水晶回响|宝藏开启|幽灵小屋|生日派对|早安闹钟|门铃叮咚|睡前摇篮','Star chime|Toy train|Ocean swell|Fanfare|Fire siren|Police patrol|Rocket launch|Takeoff|Forest morning|Raindrops|Brook|Campfire crackle|Magic spell|Crystal echo|Treasure chest|Ghost cabin|Birthday party|Morning alarm|Doorbell|Lullaby');
group('精选|交通工具|自然环境|幻想情景|日常生活|全部|消防车|警车|救护车|火箭|飞机|篝火|火焰|海洋|大海|森林|草地|月亮|太阳|冰雪世界|冰山|闪电|火山|岩浆|星星|魔法城堡|魔法|宝藏|黄金|鬼屋|幽灵|水晶|房子|家|路灯|夜灯|生日蜡烛|舞台|派对|危险警报|安全通行|停车','Featured|Transport|Nature|Fantasy|Everyday life|All|Fire engine|Police car|Ambulance|Rocket|Plane|Campfire|Flame|Ocean|Open sea|Forest|Meadow|Moon|Sun|Snow world|Iceberg|Lightning|Volcano|Lava|Stars|Magic castle|Magic|Treasure|Gold|Haunted house|Ghost|Crystal|House|Home|Streetlight|Night light|Birthday candle|Stage|Party|Alarm|Safe crossing|Parking');
group('配套声音场景|声音场景|声音控制|运行声光|播放声音|停止|声音感应已启用|连接距离传感器后，进入阈值范围即可触发。|声音由当前浏览器播放。|应用声音规则|用文字描述声音规则|例如：靠近 10 厘米时播放星光铃|语音描述|预览声音规则|声音规则预览|请填写声音场景名称，感应距离应在 2–100 cm 之间。|确认应用|搜索声音或场景|搜索声音场景|点击卡片试听|没有匹配的声音场景。|正在试听|试听|停止试听|应用所选声音','Paired sounds|Sound scenes|Sound controls|Run light & sound|Play sound|Stop|Sound sensing enabled|Connect the distance sensor to trigger within range.|Audio plays in this browser.|Apply sound rule|Describe a sound rule|Example: play Star chime within 10 cm|Dictate|Preview sound rule|Sound rule preview|Enter a sound name and a distance from 2 to 100 cm.|Confirm and apply|Search sounds or scenes|Search sound scenes|Select a card to listen|No matching sounds.|Playing|Listen|Stop preview|Apply selected sound');
group('保存到我的作品|作品名称|保存作品|作品已保存|云端升降屋|落日街区|垂直街市|创作者公寓|屋顶养蜂学校|当物体进入|cm 范围时|作品启动后|同步播放|播放|离开感应范围后关灯。|示例作品|基本信息|的作品记录|照片记录|尚未添加照片|可在作品详情中添加照片|查看作品|块积木|到工作台调整|作品照片|写下作品故事|作品故事|保存故事|语音转文字|录音讲故事|当前浏览器不支持录音|结束录音|无法使用麦克风，点击重试|翻下一件作品','Save to my projects|Project name|Save project|Project saved|Sky Lift House|Sunset Block|Vertical Market|Makers’ Apartments|Rooftop Bee School|Within|cm of an object|When the project starts|play together|Play|Switch off outside the sensor range.|Sample project|Project info|project record|Photo record|No photo yet|Add a photo in project details|Open project|bricks|Edit in workbench|Project photo|Write the project story|Project story|Save story|Transcribe|Record a story|Recording is unavailable in this browser|Finish recording|Microphone unavailable. Tap to retry.|Next project');
group('套装|散装|形状|没有符合条件的积木。|库存为空，添加第一块积木吧。|核对|添加积木|核对积木并入库|名称|类型|数量|套装条码|拍照初识颜色 / 扫描套装条码|确认名称、形状和数量后入库。|当前浏览器不支持条码识别，请手动输入条码。|已读到条码，请核对套装信息。|未读到条码，可重拍或手动输入。|照片中心的主要颜色为|，请核对并补充形状。|图片读取失败，请手动录入。|确认入库','Set|Loose|Shape|No matching bricks.|Your inventory is empty. Add your first brick.|Review|Add a brick|Review inventory entry|Name|Type|Quantity|Set barcode|Detect colour or scan a set barcode|Check the name, shape and quantity before saving.|Enter the barcode manually in this browser.|Barcode found. Check the set details.|Barcode not found. Retake or enter manually.|Detected colour:|. Check the shape.|Image unavailable. Enter the details manually.|Add to inventory');
group('重设家长 PIN|家长验证|设置本机家长 PIN|今日使用额度已到，可由家长延长时间。|休息时间到了，请稍后继续。|首次使用请设置 4–8 位数字 PIN，并保存恢复码。|恢复码|家长 PIN|新的 4–8 位数字 PIN|确认|设置并进入|使用 PIN|忘记 PIN|保存恢复码|更换 PIN 时需要此恢复码，请由家长保管。|我已保存|验证未通过，请重新输入。','Reset parent PIN|Parent verification|Set a parent PIN|Daily limit reached. A parent can extend it.|Time for a break. Come back shortly.|Choose a 4–8 digit PIN and keep the recovery code.|Recovery code|Parent PIN|New PIN (4–8 digits)|Confirm|Set PIN and enter|Use PIN|Forgot PIN|Save recovery code|Keep this code to reset your parent PIN.|I saved the code|Verification failed. Please try again.');
group('分钟|秒|今日使用时长|近七天累计|今日剩余额度|不限时|今日使用时段|近七天使用趋势|当前浏览器 · 儿童页面前台使用时间|时间管理|锁定家长模式|每日额度（分钟，0 表示不限）|连续使用多久后休息（分钟，0 表示关闭）|每次休息（分钟）|保存设置|今天延长 10 分钟|结束本次休息','min|sec|Time today|Last seven days|Time left today|Unlimited|Activity by hour|Seven-day activity|Time spent on child screens in this browser|Time settings|Lock parent mode|Daily limit in minutes (0 = unlimited)|Break after this many minutes (0 = off)|Break length in minutes|Save settings|Add 10 minutes today|End this break');
group('生成规则预览|输入颜色、动作或情景名称，可在本机生成规则预览。|规则预览|返回修改|确认并运行|确认并预览|请指定颜色和动作，例如“靠近 5 厘米时蓝色呼吸”。|请选择 2 至 100 厘米的距离。|请输入 2–100 之间的整数。|不限|离开范围后关灯|预览中|待发送|已选择|发送中|已确认|失败|未确认|预览|连接设备后可应用此情景。|上一组|下一组|没有匹配的情景|情景|搜索情景、颜色或动作|触发后|感应|距离|等待设备数据|感应模式|恢复|熄灭|持续呼吸|已停止|已暂停|已连接|设备已连接|正在连接|距离传感器|串口通信|模拟灯效|LED 灯','Generate preview|Enter a colour, effect or scene to preview a rule locally.|Rule preview|Edit again|Confirm and run|Confirm preview|Specify a colour and effect, e.g. blue pulse within 5 cm.|Choose a distance from 2 to 100 cm.|Enter a whole number from 2 to 100.|Unlimited|Lights off outside range|Previewing|Ready to send|Selected|Sending|Confirmed|Failed|Unconfirmed|Preview|Connect to apply this scene.|Previous group|Next group|No matching scenes|Scenes|Search scenes, colours or effects|On trigger|Sensing|Distance|Awaiting device data|Sensor mode|Resume|Off|Continuous pulse|Stopped|Paused|Online|Device connected|Connecting|Distance sensor|Serial link|Simulated light|LED');
group('请先关闭 Arduino IDE 串口监视器，再连接设备。USB 串口：115200 / 8N1。|当前浏览器不支持 USB 串口。请用电脑 Chrome / Edge 打开，并通过数据线连接 ESP32。|控制台已就绪，默认距离 5cm，尚未连接硬件。|系统 ·|发送 →|接收 ←|错误 !|理解并生成预览|例如：物体靠近5厘米时，让灯像安静的海洋一样慢慢呼吸，离开就熄灭|设置|设备尚未就绪|已发送，等待设备确认|正在发送|设备已确认|设备返回错误|未选择串口，可再次连接。|灯光状态|以青色近似浅蓝色|连接后可应用|连接距离传感器|关灯规则','Close the Arduino serial monitor first. USB serial: 115200 / 8N1.|USB serial is unavailable here. Use desktop Chrome or Edge and connect your ESP32 with a data cable.|Workbench ready. Default range: 5 cm. Hardware offline.|System ·|Send →|Receive ←|Error !|Generate preview|Example: blue pulse within 5 cm, off outside range|Settings|Device not ready|Sent. Waiting for confirmation|Sending|Device confirmed|Device error|No port selected. Try again.|Light status|Cyan approximates ice blue|Connect to apply|Connect a distance sensor|Switch-off rule');
`上一件作品|Previous project
下一件作品|Next project
串口通信记录|Serial activity log
作品册，使用左右方向键翻页|Project album. Use the left and right arrow keys to turn pages.
实验室页签|Lab sections
工作台内容|Workbench contents
情景类型|Scene categories
控制台功能|Main navigation
搜索情景|Search scenes
操作台面板|Workbench panels
点击填入示例|Fill in an example
规则输入方式|Rule input method
设备类型|Device type
选择模块|Choose a module
暂无使用记录|No activity recorded
纵轴上限|Scale maximum
感应到| triggers 
上一条指令完成后发送|Queued after the current command: 
连续选择以最后一次为准。|The latest selection is applied.
设备已断开|Device disconnected
连接中断；设备的灯光状态取决于供电和固件。|Connection interrupted. Light state depends on device power and firmware.
关灯指令已获确认，串口已关闭。|Lights off confirmed. Serial port closed.
串口已断开|Serial port disconnected
已关灯并断开连接。|Lights off. Disconnected.
USB 设备连接已中断。|USB device disconnected.
设备连接已中断|Device disconnected
请检查 USB 并重新连接。|Check the USB cable and reconnect.
关灯指令|Lights-off command
请检查设备后点击重试；收到关灯确认后再断开。|Check the device and retry. The port closes after lights-off confirmation.
尚未确认关灯，串口连接保持打开。|The serial link stays open until lights-off is confirmed.
未能确认关灯，连接已保留|Lights-off unconfirmed. Connection retained.
关闭串口：|Closing port: 
正在发送关灯指令，设备确认后断开连接。|Switching off before disconnecting.
连接失败：|Connection failed: 
。请关闭 Arduino 串口监视器并检查 USB。|. Close the Arduino serial monitor and check the USB connection.
串口已打开，115200 baud|Serial port open at 115200 baud
设备已连接。可应用规则，或到情景页直接选择灯光。|Connected. Apply a rule or choose a light scene.
请用桌面 Chrome / Edge，通过本地文件或 localhost 打开。|Use desktop Chrome or Edge with a local file or localhost.
串口读取已停止，请重新连接。|Serial reading stopped. Reconnect the device.
读取失败：|Read failed: 
串口读取异常，尝试恢复：|Serial read error. Retrying: 
设备返回提示|Device message
已收到设备规则|Device rule received
查询完成。|Query complete.
以上为设备回传的感应规则；离开范围后关灯。|Rule reported by the device. Lights switch off outside range.
已收到设备数据|Device data received
最近回报：灯亮|Last report: light on
最近回报：灯灭|Last report: light off
无回波|No echo
超声波测量|Ultrasonic reading
请检查超声波接线|Check ultrasonic sensor wiring
指令已写入串口；请检查固件或连接后重试。|Command sent. Check firmware and wiring, then retry.
未收到设备确认|No device confirmation
等待设备确认超时|Device confirmation timed out
发送失败|Send failed
请使用一个距离条件及一个颜色/动作，或选择情景。|Choose a scene or use one distance, colour and effect.
暂不支持这条规则|Unsupported rule
规则无法识别|Unrecognised rule
距离无效|Invalid distance
距离需为 2–100cm 的整数|Enter a whole number from 2 to 100 cm
正在关灯并断开|Switching off and disconnecting
正在断开|Disconnecting
点击情景立即执行；连续选择以最后一次为准。|Choose a scene to run it. The latest selection is applied.
演示已关闭|Preview off
千问设置|Qwen settings
中国内地（北京）|Mainland China (Beijing)
国际（新加坡）|International (Singapore)
服务地域|Service region
千问 API Key|Qwen API key
启用千问|Enable Qwen
清除密钥|Clear key
先看预览，再确认应用|Preview before applying
千问建议 · 预览确认|Qwen suggestion · Review
待你确认 · 模拟预览|Awaiting confirmation · Simulation
确认后执行的规则|Rule to apply
确认并应用到灯光|Confirm and apply to light
生成预览|Generate preview
语音输入未完成|Dictation incomplete
可以直接输入描述。|Type the description instead.
示例已填入，点击“理解并生成预览”交给千问。|Example inserted. Generate a preview to continue.
描述已修改，请重新生成预览。|Description changed. Generate a new preview.`.split('\n').forEach(line=>{const [key,value]=line.split('|');dictionary.set(key,value)});
group('操作台|我的资产|拥有的套装|管理积木库|我的设备|暂无套装|个人资料|积木组件','Workbench|My assets|My sets|Manage inventory|My devices|No sets yet|Profile|Brick assembly');
group('我的乐高套装|查看设备状态|信标塔|拱桥|滑翔机|夜班列车|峡谷栈道|车站|穹顶展馆|时钟塔|帆船|探测车|山门|风车|晶体山|双塔剧院|通讯站','My LEGO sets|View device status|Beacon Tower|Arch Bridge|Glider|Night Train|Canyon Walk|Station|Dome Pavilion|Clock Tower|Sailboat|Rover|Mountain Gate|Windmill|Crystal Mountain|Twin Tower Theatre|Relay Station');
dictionary.set('套装数量','Set count');
dictionary.set('查看设备状态','View device status');
dictionary.set('查看详情','View details');dictionary.set('浏览器音频','Browser audio');
dictionary.set('选择工作模式','Choose a mode');dictionary.set('切换模式','Change mode');
const ordered=[...dictionary.keys()].sort((a,b)=>b.length-a.length);
const pattern=new RegExp(ordered.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
function english(s){
 if(!/[\u3400-\u9fff]/.test(s))return s;
 if(dictionary.has(s.trim()))return s.replace(s.trim(),dictionary.get(s.trim()));
 return s.replace(pattern,(m,offset)=>{const next=s[offset+m.length];return dictionary.get(m)+(next&&/[\u3400-\u9fff]/.test(next)?' ':'')}).replace(/，/g,', ').replace(/。/g,'.').replace(/：/g,': ').replace(/；/g,'; ').replace(/[「」]/g,'"');
}
window.brickEnglish=english;
window.brickCommand=s=>{
 for(const key of [...Object.keys(palette),...scenes.map(sc=>sc.name),'常亮','闪烁','呼吸']){
  const word=dictionary.get(key);
  if(word)s=s.replace(new RegExp('\\b'+word+'\\b','gi'),key);
 }
 return s.replace(/\bblink\b/gi,'闪烁').replace(/\bbreath(?:e|ing)?\b/gi,'呼吸');
};
const records=new WeakMap(),attrs=new WeakMap();
let lang=localStorage.getItem('brickshop.language')==='en'?'en':'zh';
function applyText(n){
 if(!n.parentElement||n.parentElement.closest('script,style,svg,textarea,[translate=no]'))return;
 const prev=records.get(n),raw=prev&&n.data===prev.output?prev.raw:n.data;
 if(!/[\u3400-\u9fff]/.test(raw))return;
 const output=lang==='en'?english(raw):raw;
 records.set(n,{raw,output});
 if(n.data!==output)n.data=output;
}
function applyElement(el){
 if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.value=el.value;
 const data=attrs.get(el)||{};
 for(const k of ['placeholder','title','aria-label','alt']){
  const val=el.getAttribute(k);if(!val)continue;
  const raw=data[k]?.output===val?data[k].raw:val;
  const output=lang==='en'?english(raw):raw;
  data[k]={raw,output};if(val!==output)el.setAttribute(k,output);
 }
 attrs.set(el,data);
}
function visit(root){
 if(root.nodeType===3){applyText(root);return}
 if(root.nodeType!==1||root.closest('svg,script,style,[translate=no]'))return;
 applyElement(root);
 for(const child of root.childNodes)visit(child);
}
function update(){
 document.documentElement.lang=lang==='en'?'en':'zh-CN';
 document.title=lang==='en'?'SmartBrick · Superpower Lab':'SmartBrick · 超能力实验室';
 document.querySelectorAll('.system-language').forEach(el=>el.value=lang);
 visit(document.body);
}
document.querySelectorAll('.system-language').forEach(el=>el.onchange=()=>{lang=el.value;localStorage.setItem('brickshop.language',lang);update()});
update();
new MutationObserver(records=>{for(const r of records){if(r.type==='childList')r.addedNodes.forEach(visit);else if(r.type==='attributes')applyElement(r.target);else applyText(r.target)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label','alt']});
})();
