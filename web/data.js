// Content for Arif's Advanced Notebook. Each section: en/bn title + body, basics (story pop-ups), anim key.
window.S = [
{id:'conv', anim:'conv',
en:{t:'1 · How a network sees an image', b:`
<p>A CT slice is a grid of numbers. A <b>convolution layer</b> slides small learned filters (kernels) over that grid. Each filter makes one <b>feature map</b> that lights up where its pattern appears. Early layers find edges and textures; deeper layers combine them into shapes such as "round organ border" or "vertebral body".</p>
<div class="math"><span class="f">y[i,j] = Σ<sub>m,n</sub> w[m,n] · x[i+m, j+n] + b</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">out = ⌊(in − k + 2p) / s⌋ + 1</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>A 3×3 conv with padding 1 and stride 1 keeps the size; a 2×2 max-pool halves it. Weights are shared across the whole image, so a 3×3 conv from 64 to 128 channels has only 3·3·64·128 + 128 = 73,856 parameters, whatever the image size.</p>
<p><b>Advanced:</b> the <b>receptive field</b> is how much of the input one output voxel can "see". Stacking convs and pooling grows it quickly, which is how U-Nets see both fine borders and the whole abdomen. In 3D CT, kernels are 3×3×3 and memory grows with depth × height × width, so we train on patches (e.g. 96×96×96) and stitch predictions back with <b>sliding-window inference</b>.</p>`},
bn:{t:'১ · নেটওয়ার্ক কীভাবে ছবি দেখে', b:`
<p>একটা CT স্লাইস আসলে সংখ্যার একটা গ্রিড। <b>Convolution layer</b> ছোট ছোট শেখা ফিল্টার (kernel) গ্রিডের উপর দিয়ে সরিয়ে নেয়। প্রতিটা ফিল্টার একটা <b>feature map</b> বানায় — যেখানে তার প্যাটার্ন আছে সেখানে উজ্জ্বল হয়। প্রথম দিকের layer কিনারা আর টেক্সচার খোঁজে; গভীর layer সেগুলো মিলিয়ে "গোল অঙ্গের সীমানা" বা "কশেরুকার শরীর" চেনে।</p>
<div class="math"><span class="f">y[i,j] = Σ<sub>m,n</sub> w[m,n] · x[i+m, j+n] + b</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">out = ⌊(in − k + 2p) / s⌋ + 1</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>3×3 conv, padding 1, stride 1 হলে সাইজ একই থাকে; 2×2 max-pool সাইজ অর্ধেক করে। পুরো ছবিতে একই weight ব্যবহার হয়, তাই 64 থেকে 128 channel-এর 3×3 conv-এ মাত্র 73,856টি parameter — ছবি যত বড়ই হোক।</p>
<p><b>Advanced:</b> <b>receptive field</b> মানে একটা output voxel ইনপুটের কতটুকু "দেখতে" পায়। conv আর pooling স্তূপ করলে এটা দ্রুত বাড়ে — তাই U-Net সূক্ষ্ম সীমানা আর পুরো পেট দুটোই দেখে। 3D CT-তে kernel 3×3×3, মেমরি অনেক লাগে, তাই আমরা ছোট patch-এ (যেমন 96³) ট্রেন করি আর <b>sliding-window inference</b> দিয়ে আবার জোড়া লাগাই।</p>`},
basics:[
{en:{t:'Convolution = a rubber stamp', s:`<p>Imagine a small 3×3 rubber stamp with a number in each square. Press it on the top-left corner of the picture. Multiply every stamp number with the pixel under it, add the nine results, and write the total in a new notebook. Slide one square to the right and press again. Row by row you fill a new, smaller picture.</p><p>When the picture under the stamp looks like the stamp's pattern (for example dark on the left, bright on the right), the total is big. When it doesn't, the total is near zero. That new picture is a <b>feature map</b>. A real network has hundreds of stamps, and it learns the numbers on them by itself during training.</p>`},
 bn:{t:'Convolution = একটা রাবার স্ট্যাম্প', s:`<p>একটা ছোট ৩×৩ রাবার স্ট্যাম্প ভাবুন, প্রতিটা ঘরে একটা সংখ্যা। ছবির উপরের-বাম কোণে চাপ দিন। স্ট্যাম্পের প্রতিটা সংখ্যা তার নিচের পিক্সেলের সাথে গুণ করুন, ৯টা যোগ করুন, যোগফল নতুন খাতায় লিখুন। এক ঘর ডানে সরিয়ে আবার চাপ দিন। এভাবে সারি ধরে নতুন একটা ছোট ছবি তৈরি হয়।</p><p>নিচের ছবি যদি স্ট্যাম্পের প্যাটার্নের মতো হয় (যেমন বামে অন্ধকার, ডানে উজ্জ্বল), যোগফল বড়। না মিললে প্রায় শূন্য। এই নতুন ছবিটাই <b>feature map</b>। আসল নেটওয়ার্কে শত শত স্ট্যাম্প থাকে, আর ট্রেনিং-এর সময় সে নিজেই সংখ্যাগুলো শিখে নেয়।</p>`}},
{en:{t:'Output size formula', s:`<p>Think of a window sliding along a 10-step corridor. With a window 3 steps wide (k = 3), you can stand in 8 positions: 10 − 3 + 1. Padding (p) adds fake steps at both ends so the window can reach the edges. Stride (s) is how many steps you jump each time: jump 2 and you stand in about half as many positions.</p><p>So: out = (in − k + 2p) / s + 1. Example: in = 128, k = 3, p = 1, s = 1 → 128. Same size. With s = 2 → 64.</p>`},
 bn:{t:'Output size সূত্র', s:`<p>১০ ধাপের একটা বারান্দায় একটা জানালা সরছে ভাবুন। জানালা ৩ ধাপ চওড়া হলে (k = 3) সে ৮টা জায়গায় দাঁড়াতে পারে: 10 − 3 + 1। Padding (p) দুই প্রান্তে নকল ধাপ যোগ করে যাতে জানালা কিনারা পর্যন্ত যেতে পারে। Stride (s) মানে প্রতিবার কয় ধাপ লাফ দেয়: ২ ধাপ লাফালে অবস্থান প্রায় অর্ধেক।</p><p>তাই: out = (in − k + 2p) / s + 1। উদাহরণ: in = 128, k = 3, p = 1, s = 1 → 128। s = 2 হলে → 64।</p>`}},
{en:{t:'Pooling = a class captain', s:`<p>Max-pooling looks at every 2×2 block and keeps only the largest value. Like a class captain who reports only the loudest voice from each bench to the teacher: the class report is four times shorter, but the important signal survives. Pooling makes the map smaller, saves memory, and makes the network a little tolerant of small shifts.</p>`},
 bn:{t:'Pooling = ক্লাস ক্যাপ্টেন', s:`<p>Max-pooling প্রতিটা ২×২ ব্লক দেখে শুধু সবচেয়ে বড় মানটা রাখে। ক্লাস ক্যাপ্টেনের মতো — প্রতিটা বেঞ্চ থেকে শুধু সবচেয়ে জোরালো আওয়াজটা শিক্ষককে জানায়। রিপোর্ট চারগুণ ছোট হয়, কিন্তু জরুরি সংকেত থেকে যায়। এতে map ছোট হয়, মেমরি বাঁচে, আর ছোটখাটো সরে যাওয়ায় নেটওয়ার্ক বিভ্রান্ত হয় না।</p>`}},
{en:{t:'Channels', s:`<p>A colour photo has 3 channels: red, green, blue. A CT slice has 1. After a conv layer with 64 filters you get 64 channels: 64 "opinion maps", each saying where its own pattern appears. A tensor in PyTorch is written B × C × H × W (batch, channels, height, width), or B × C × D × H × W in 3D.</p>`},
 bn:{t:'Channel কী', s:`<p>রঙিন ছবিতে ৩টা channel: লাল, সবুজ, নীল। CT স্লাইসে ১টা। ৬৪টা ফিল্টারের conv layer-এর পর ৬৪টা channel — ৬৪টা "মতামতের ম্যাপ", প্রতিটা বলে তার নিজের প্যাটার্ন কোথায়। PyTorch-এ tensor লেখা হয় B × C × H × W (batch, channel, উচ্চতা, প্রস্থ), 3D-তে B × C × D × H × W।</p>`}}
]},

{id:'train', anim:'train',
en:{t:'2 · How a model learns', b:`
<p>Training repeats four steps thousands of times: <b>forward</b> (predict), <b>loss</b> (measure how wrong), <b>backward</b> (compute gradients with autograd), <b>update</b> (optimizer changes the weights a little).</p>
<div class="math"><span class="f">w ← w − η · ∂L/∂w</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">BCE = −[ y·log p + (1−y)·log(1−p) ]</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>For segmentation the usual loss is <b>Dice + cross-entropy</b>: cross-entropy gives stable per-voxel gradients, Dice handles class imbalance (a tiny tumour among millions of background voxels). The usual optimizer is <b>AdamW</b> or <b>SGD with momentum</b> (nnU-Net uses SGD, lr 0.01, poly decay).</p>
<p><b>Advanced:</b> always watch <b>training and validation loss together</b>. If validation gets worse while training improves, you are overfitting: use augmentation, weight decay, more data, or early stopping. If validation is suspiciously better than training, suspect leakage (Section 10). Mixed precision (AMP) halves memory; gradient accumulation simulates big batches on a small GPU.</p>`},
bn:{t:'২ · মডেল কীভাবে শেখে', b:`
<p>ট্রেনিং মানে চারটা ধাপ হাজারবার: <b>forward</b> (অনুমান), <b>loss</b> (কতটা ভুল মাপা), <b>backward</b> (autograd দিয়ে gradient বের করা), <b>update</b> (optimizer weight একটু বদলায়)।</p>
<div class="math"><span class="f">w ← w − η · ∂L/∂w</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">BCE = −[ y·log p + (1−y)·log(1−p) ]</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>সেগমেন্টেশনে সাধারণ loss হলো <b>Dice + cross-entropy</b>: cross-entropy প্রতিটা voxel-এ স্থির gradient দেয়, Dice ছোট জিনিস (লাখো background voxel-এর মধ্যে ছোট টিউমার) সামলায়। সাধারণ optimizer <b>AdamW</b> বা <b>momentum-সহ SGD</b> (nnU-Net: SGD, lr 0.01, poly decay)।</p>
<p><b>Advanced:</b> সবসময় <b>training আর validation loss একসাথে</b> দেখুন। validation খারাপ হচ্ছে অথচ training ভালো — মানে overfitting: augmentation, weight decay, বেশি ডেটা বা early stopping লাগবে। validation যদি training-এর চেয়েও সন্দেহজনক ভালো হয়, leakage সন্দেহ করুন (অধ্যায় ১০)। Mixed precision (AMP) মেমরি অর্ধেক করে; gradient accumulation ছোট GPU-তে বড় batch-এর কাজ করে।</p>`},
basics:[
{en:{t:'Loss = how wrong, in one number', s:`<p>A teacher marks your answer sheet and gives one number: how many marks you lost. That number is the loss. Cross-entropy punishes confident wrong answers very hard: saying "100% sure this voxel is liver" when it is not costs a lot. Saying "51% liver" when it is not costs little. So the model learns to be confident only when it is right.</p>`},
 bn:{t:'Loss = কতটা ভুল, এক সংখ্যায়', s:`<p>শিক্ষক খাতা দেখে একটা সংখ্যা দেন: কত নম্বর কাটা গেল। সেটাই loss। Cross-entropy আত্মবিশ্বাসী ভুলকে খুব কঠিন শাস্তি দেয়: "১০০% নিশ্চিত এটা লিভার" বলে ভুল হলে অনেক নম্বর কাটে; "৫১% লিভার" বলে ভুল হলে কম কাটে। তাই মডেল শেখে — শুধু ঠিক হলেই আত্মবিশ্বাসী হও।</p>`}},
{en:{t:'Gradient descent = a foggy hill', s:`<p>You are on a hill in thick fog and want to reach the valley (lowest loss). You cannot see far, but you can feel the slope under your feet. Take a small step downhill. Feel again. Repeat.</p><p>The slope is the <b>gradient</b> ∂L/∂w. The step size is the <b>learning rate</b> η. Too big a step and you jump over the valley and bounce around; too small and you walk forever. Adam is like wearing shoes that remember which way you were going (momentum) and take smaller steps on steep, bumpy ground.</p>`},
 bn:{t:'Gradient descent = কুয়াশায় পাহাড় থেকে নামা', s:`<p>ঘন কুয়াশায় আপনি পাহাড়ের উপর, নামতে চান উপত্যকায় (সবচেয়ে কম loss)। দূরে দেখা যায় না, কিন্তু পায়ের নিচের ঢাল টের পান। ঢাল বরাবর একটু নামুন। আবার টের পান। আবার নামুন।</p><p>ঢালটাই <b>gradient</b> ∂L/∂w। পায়ের ধাপের মাপ <b>learning rate</b> η। ধাপ বেশি বড় হলে উপত্যকা পেরিয়ে লাফালাফি; বেশি ছোট হলে সারাজীবন হাঁটা। Adam যেন এমন জুতা যা মনে রাখে আপনি কোন দিকে যাচ্ছিলেন (momentum), আর খাড়া এবড়োখেবড়ো জায়গায় ছোট ধাপ দেয়।</p>`}},
{en:{t:'Batch, iteration, epoch', s:`<p>A <b>batch</b> is a handful of examples processed together (e.g. 2 CT patches). An <b>iteration</b> is one update from one batch. An <b>epoch</b> means the model has seen every training example once. 1,000 patches, batch 2 → 500 iterations per epoch.</p>`},
 bn:{t:'Batch, iteration, epoch', s:`<p><b>Batch</b> হলো একসাথে প্রসেস করা কয়েকটা উদাহরণ (যেমন ২টা CT patch)। <b>Iteration</b> হলো একটা batch থেকে একবার update। <b>Epoch</b> মানে মডেল সব ট্রেনিং উদাহরণ একবার দেখেছে। ১,০০০ patch, batch 2 → প্রতি epoch-এ ৫০০ iteration।</p>`}},
{en:{t:'Overfitting = memorizing the guidebook', s:`<p>A student memorizes the answers to last year's papers. On those papers she scores 100%. In the real exam, with new questions, she fails. The model does the same when it memorizes training images: training loss keeps falling while validation loss rises. The cure: more varied data (augmentation), regularization, a smaller model, or stopping at the best validation point.</p>`},
 bn:{t:'Overfitting = গাইড বই মুখস্থ', s:`<p>একজন ছাত্রী গত বছরের প্রশ্নের উত্তর মুখস্থ করল। ওই প্রশ্নে ১০০%। আসল পরীক্ষায় নতুন প্রশ্ন — ফেল। মডেলও ট্রেনিং ছবি মুখস্থ করলে একই হয়: training loss কমে, validation loss বাড়ে। সমাধান: বৈচিত্র্যময় ডেটা (augmentation), regularization, ছোট মডেল, বা সেরা validation বিন্দুতে থামা।</p>`}}
]},

{id:'unet', anim:'unet',
en:{t:'3 · U-Net → UNet++ (Zhou\'s famous idea)', b:`
<p><b>U-Net</b> (2015) has an encoder that shrinks the image and learns <i>what</i> is there, a decoder that grows it back and decides <i>where</i>, and <b>skip connections</b> that copy fine detail across. Zhou saw two problems: the <b>semantic gap</b> between encoder and decoder features, and the <b>unknown best depth</b>.</p>
<div class="math"><span class="f">X<sup>i,j</sup> = H( [ X<sup>i,0</sup>, …, X<sup>i,j−1</sup>, Up(X<sup>i+1,j−1</sup>) ] )</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">L = (1/4) Σ<sub>j=1..4</sub> [ BCE(ŷ<sup>j</sup>, y) + DiceLoss(ŷ<sup>j</sup>, y) ]</span><button class="mb" data-b="2"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p><b>UNet++</b> fills each skip path with dense convolution blocks so features are gradually translated before fusion, and adds an output head at X0,1…X0,4. Training all heads together (<b>deep supervision</b>) trains U-Nets of depth 1–4 at once; at test time you can average them or <b>prune</b> to a shallow one for speed. Use the buttons on the animation: switch to U-Net, then choose L1–L4.</p>
<p><b>Honest limits:</b> more memory than U-Net, and strong training recipes (nnU-Net) shrink the gap between architectures. But deep supervision and multi-scale fusion are now standard everywhere.</p>`},
bn:{t:'৩ · U-Net → UNet++ (জৌ-এর বিখ্যাত আইডিয়া)', b:`
<p><b>U-Net</b> (2015)-এ encoder ছবি ছোট করে শেখে <i>কী</i> আছে, decoder আবার বড় করে ঠিক করে <i>কোথায়</i>, আর <b>skip connection</b> সূক্ষ্ম ডিটেইল পার করে দেয়। জৌ দুটো সমস্যা দেখলেন: encoder আর decoder feature-এর মধ্যে <b>semantic gap</b>, আর <b>সেরা গভীরতা অজানা</b>।</p>
<div class="math"><span class="f">X<sup>i,j</sup> = H( [ X<sup>i,0</sup>, …, X<sup>i,j−1</sup>, Up(X<sup>i+1,j−1</sup>) ] )</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">L = (1/4) Σ<sub>j=1..4</sub> [ BCE(ŷ<sup>j</sup>, y) + DiceLoss(ŷ<sup>j</sup>, y) ]</span><button class="mb" data-b="2"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p><b>UNet++</b> প্রতিটা skip পথে ঘন conv block বসায় যাতে feature ধীরে ধীরে "অনুবাদ" হয়ে তারপর মেলে, আর X0,1…X0,4-এ output head যোগ করে। সব head একসাথে ট্রেন করা (<b>deep supervision</b>) মানে ১–৪ গভীরতার সব U-Net একসাথে শেখা; টেস্টে গড় নিতে পারেন বা গতির জন্য অগভীরটা রেখে <b>prune</b> করতে পারেন। অ্যানিমেশনের বোতাম চাপুন: U-Net-এ যান, তারপর L1–L4 বেছে দেখুন।</p>
<p><b>সীমাবদ্ধতা:</b> U-Net-এর চেয়ে বেশি মেমরি, আর শক্তিশালী ট্রেনিং রেসিপি (nnU-Net) আর্কিটেকচারের পার্থক্য কমিয়ে দেয়। তবু deep supervision আর multi-scale fusion এখন সব জায়গায় স্ট্যান্ডার্ড।</p>`},
basics:[
{en:{t:'Encoder–decoder = zooming a map', s:`<p>Open Google Maps on your street, then zoom out. You lose the street names but you understand "this is the city centre, the river is there". That is the encoder: less detail, more meaning. Now zoom back in to draw the exact border of a park. That is the decoder. The skip connection hands the decoder the zoomed-in street map you saw at the start, so the border it draws is sharp, not blurry.</p>`},
 bn:{t:'Encoder–decoder = ম্যাপ zoom করা', s:`<p>Google Maps-এ নিজের রাস্তা খুলুন, তারপর zoom out করুন। রাস্তার নাম হারালেন, কিন্তু বুঝলেন "এটা শহরের কেন্দ্র, নদী ওদিকে"। এটাই encoder: কম ডিটেইল, বেশি অর্থ। এবার আবার zoom in করে একটা পার্কের সঠিক সীমানা আঁকুন — এটা decoder। Skip connection শুরুর zoom-in করা রাস্তার ম্যাপটা decoder-কে দিয়ে দেয়, তাই সীমানা ঝাপসা না হয়ে তীক্ষ্ণ হয়।</p>`}},
{en:{t:'Semantic gap = two languages', s:`<p>The encoder's early features speak "edge language": "bright line here, rough texture there". The decoder's features speak "meaning language": "this is liver". U-Net forces them to talk directly, which is hard. UNet++ puts translators in between: the nested blocks X0,1, X0,2, X0,3 each translate a bit more, so by the time they reach the decoder they speak almost the same language.</p>`},
 bn:{t:'Semantic gap = দুই ভাষা', s:`<p>Encoder-এর শুরুর feature "কিনারার ভাষায়" কথা বলে: "এখানে উজ্জ্বল রেখা, ওখানে খসখসে টেক্সচার"। Decoder বলে "অর্থের ভাষায়": "এটা লিভার"। U-Net তাদের সরাসরি কথা বলতে বাধ্য করে — কঠিন। UNet++ মাঝে অনুবাদক বসায়: X0,1, X0,2, X0,3 প্রতিটা একটু একটু অনুবাদ করে, decoder-এ পৌঁছাতে পৌঁছাতে দুজনে প্রায় এক ভাষায় কথা বলে।</p>`}},
{en:{t:'Deep supervision = checking every step', s:`<p>A good maths teacher marks not only the final answer but each line of working. Mistakes are caught early, and even the first lines become good. Deep supervision adds a loss at every output head, so even the shallow sub-networks learn to segment on their own. That is what makes pruning possible: if Output 2 is already good, you can delete the rest and run twice as fast.</p>`},
 bn:{t:'Deep supervision = প্রতিটা ধাপ চেক', s:`<p>ভালো গণিত শিক্ষক শুধু শেষ উত্তর না, প্রতিটা লাইনের কাজ দেখেন। ভুল আগেই ধরা পড়ে, প্রথম লাইনগুলোও ভালো হয়। Deep supervision প্রতিটা output head-এ loss দেয়, তাই অগভীর অংশও নিজে নিজে segment করতে শেখে। এজন্যই pruning সম্ভব: Output 2 যদি আগেই ভালো হয়, বাকিটা মুছে দ্বিগুণ গতিতে চালানো যায়।</p>`}}
]},

{id:'se', anim:'se',
en:{t:'4 · Attention: the Squeeze-and-Excitation block', b:`
<p>SE blocks are common in compact medical classifiers (for example skin-lesion models). SE asks: <i>which channels matter for this image?</i> It squeezes each channel to one number, passes those numbers through a tiny two-layer network, and multiplies each channel by a weight between 0 and 1.</p>
<div class="math"><span class="f">z<sub>c</sub> = mean(x<sub>c</sub>) &nbsp;·&nbsp; s = σ(W<sub>2</sub> · ReLU(W<sub>1</sub> z)) &nbsp;·&nbsp; out<sub>c</sub> = s<sub>c</sub> · x<sub>c</sub></span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>Cost: with reduction r = 16, an SE block on 256 channels adds only 2·256·16 + 16 + 256 ≈ 8.5k parameters. <b>Relatives:</b> CBAM adds spatial attention, ECA replaces the FC layers with a 1D conv, and Attention U-Net puts spatial "attention gates" on skip connections. Transformers (ViT, Swin) use self-attention between all patches, which is global but costly in 3D.</p>`},
bn:{t:'৪ · Attention: Squeeze-and-Excitation block', b:`
<p>ছোট মেডিকেল classifier-এ (যেমন ত্বকের ক্ষতের মডেলে) SE block প্রচলিত। SE জিজ্ঞেস করে: <i>এই ছবির জন্য কোন channel গুরুত্বপূর্ণ?</i> প্রতিটা channel-কে একটা সংখ্যায় চেপে ফেলে, সেগুলো ছোট্ট দুই-স্তরের নেটওয়ার্কে দেয়, আর প্রতিটা channel-কে 0 থেকে 1-এর একটা weight দিয়ে গুণ করে।</p>
<div class="math"><span class="f">z<sub>c</sub> = mean(x<sub>c</sub>) &nbsp;·&nbsp; s = σ(W<sub>2</sub> · ReLU(W<sub>1</sub> z)) &nbsp;·&nbsp; out<sub>c</sub> = s<sub>c</sub> · x<sub>c</sub></span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>খরচ: r = 16 হলে 256 channel-এ SE মাত্র ≈ 8.5k parameter যোগ করে। <b>আত্মীয়রা:</b> CBAM spatial attention যোগ করে, ECA FC-র বদলে 1D conv ব্যবহার করে, Attention U-Net skip connection-এ spatial "attention gate" বসায়। Transformer (ViT, Swin) সব patch-এর মধ্যে self-attention করে — বিশ্বব্যাপী দেখে, কিন্তু 3D-তে ব্যয়বহুল।</p>`},
basics:[
{en:{t:'SE = a sound mixer', s:`<p>Think of 64 channels as 64 instruments in a band. SE listens to the whole song for a moment (squeeze: one average loudness per instrument), decides which instruments matter for this particular song (excitation: the small network), then pushes some faders up and pulls others down (scale). For a melanoma image the "irregular border" channels go up; for an eczema image, the "texture" channels go up.</p>`},
 bn:{t:'SE = সাউন্ড মিক্সার', s:`<p>৬৪টা channel-কে একটা ব্যান্ডের ৬৪টা বাদ্যযন্ত্র ভাবুন। SE পুরো গানটা এক মুহূর্ত শোনে (squeeze: প্রতিটা যন্ত্রের গড় আওয়াজ), ঠিক করে এই গানে কোন যন্ত্র জরুরি (excitation: ছোট নেটওয়ার্ক), তারপর কিছু fader বাড়ায়, কিছু কমায় (scale)। মেলানোমার ছবিতে "অসমান সীমানা" channel বাড়ে; একজিমার ছবিতে "টেক্সচার" channel বাড়ে।</p>`}},
{en:{t:'Sigmoid = a dimmer switch', s:`<p>σ(x) = 1 / (1 + e<sup>−x</sup>) turns any number into something between 0 and 1. Very negative → almost 0 (light off). Very positive → almost 1 (full light). That is why SE weights, and binary segmentation probabilities, use sigmoid. For many classes at once that must add up to 1, we use softmax instead.</p>`},
 bn:{t:'Sigmoid = ডিমার সুইচ', s:`<p>σ(x) = 1 / (1 + e<sup>−x</sup>) যেকোনো সংখ্যাকে 0 আর 1-এর মধ্যে আনে। খুব ঋণাত্মক → প্রায় 0 (বাতি নিভানো)। খুব ধনাত্মক → প্রায় 1 (পুরো আলো)। তাই SE weight আর binary segmentation-এর সম্ভাবনা sigmoid দিয়ে। অনেক class একসাথে যাদের যোগফল 1 হতে হবে — সেখানে softmax।</p>`}}
]},

{id:'dice', anim:'dice',
en:{t:'5 · Measuring: Dice, IoU, NSD, HD95', b:`
<p>Drag the pink circle (prediction) over the green one (ground truth) and watch the scores change. Then try "Small object".</p>
<div class="math"><span class="f">DSC = 2|P∩G| / (|P|+|G|) &nbsp;·&nbsp; IoU = |P∩G| / |P∪G| &nbsp;·&nbsp; DSC = 2·IoU / (1+IoU)</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">DiceLoss = 1 − (2Σ p·g + ε) / (Σ p + Σ g + ε)</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p><b>Which metric when:</b> Dice for overall overlap; <b>NSD</b> (normalized surface Dice, tolerance τ mm) for border quality; <b>HD95</b> for the worst boundary errors in mm (catches stray blobs); for vertebrae also the <b>identification rate</b> (is each level labelled correctly?). For detection tasks use sensitivity, specificity, FROC or AUC. Report the mean and the spread (std or 95% confidence interval) per class, not one average.</p>`},
bn:{t:'৫ · মাপজোখ: Dice, IoU, NSD, HD95', b:`
<p>গোলাপি বৃত্তটা (prediction) সবুজটার (ground truth) উপর টেনে আনুন, স্কোর বদলাতে দেখুন। তারপর "Small object" চাপুন।</p>
<div class="math"><span class="f">DSC = 2|P∩G| / (|P|+|G|) &nbsp;·&nbsp; IoU = |P∩G| / |P∪G| &nbsp;·&nbsp; DSC = 2·IoU / (1+IoU)</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">DiceLoss = 1 − (2Σ p·g + ε) / (Σ p + Σ g + ε)</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p><b>কখন কোনটা:</b> সামগ্রিক মিলের জন্য Dice; সীমানার মানের জন্য <b>NSD</b> (τ mm সহনশীলতা); সবচেয়ে খারাপ সীমানা ভুলের জন্য <b>HD95</b> (দূরের ছোট টুকরো ধরে); কশেরুকার জন্য <b>identification rate</b> (প্রতিটা level-এর নাম ঠিক কি না)। Detection-এ sensitivity, specificity, FROC বা AUC। প্রতিটা class-এর গড় আর বিস্তার (std বা 95% CI) রিপোর্ট করুন, শুধু একটা গড় না।</p>`},
basics:[
{en:{t:'Dice = two cookie cutters', s:`<p>Press the true shape and the predicted shape into the same dough. Count the dough inside both cutters (the overlap), double it, and divide by all the dough inside either cutter counted separately. Same shape, same place → 1. No overlap → 0.</p><p>Why "double"? Because the overlap is counted once in each cutter, so the perfect case gives 2·A / (A + A) = 1.</p>`},
 bn:{t:'Dice = দুটো কুকি কাটার', s:`<p>আসল আকৃতি আর অনুমিত আকৃতি একই ময়দায় চাপুন। দুটো কাটারের ভিতরে যে ময়দা (overlap), তার দ্বিগুণ নিন, ভাগ করুন দুটো কাটারের আলাদা আলাদা মোট ময়দা দিয়ে। একই আকৃতি, একই জায়গা → 1। কোনো মিল নেই → 0।</p><p>"দ্বিগুণ" কেন? কারণ overlap প্রতিটা কাটারে একবার করে গোনা হয়, তাই নিখুঁত হলে 2·A / (A + A) = 1।</p>`}},
{en:{t:'Why small objects are harsh', s:`<p>Peel a 1 mm rim off a watermelon: almost nothing is lost. Peel 1 mm off a pea: half the pea is gone. The same 1-voxel border error barely changes Dice for the liver but crushes it for a small tumour or a thin vertebra. That is also why Dice loss helps with small classes: it scores each class relative to its own size.</p>`},
 bn:{t:'ছোট জিনিসে কেন কঠিন', s:`<p>তরমুজের গা থেকে 1 mm খোসা তুললে প্রায় কিছুই যায় না। মটরশুঁটি থেকে 1 mm তুললে অর্ধেক মটর শেষ। একই 1-voxel সীমানা ভুলে লিভারের Dice প্রায় বদলায় না, কিন্তু ছোট টিউমার বা পাতলা কশেরুকার Dice ধসে পড়ে। এজন্যই Dice loss ছোট class-এ সাহায্য করে: প্রতিটা class-কে তার নিজের আকারের সাপেক্ষে মাপে।</p>`}}
]},

{id:'ct', anim:'hu',
en:{t:'6 · CT, Hounsfield Units, NIfTI', b:`
<p>A CT scanner measures how strongly each tiny cube of the body absorbs X-rays, and converts that to <b>Hounsfield Units</b>: water = 0, air = −1000, bone is high.</p>
<div class="math"><span class="f">HU = 1000 · (μ − μ<sub>water</sub>) / (μ<sub>water</sub> − μ<sub>air</sub>)</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">gray = clip( (HU − (L − W/2)) / W , 0, 1 )</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>Files are usually <b>NIfTI</b> (.nii.gz): a 3D array plus a header with <b>spacing</b> (mm per voxel) and an <b>affine</b> (voxel → world position). Hospitals store <b>DICOM</b> (one file per slice with patient tags); research converts DICOM → NIfTI (e.g. dcm2niix) and removes patient identifiers. Before training, nnU-Net-style pipelines <b>resample</b> to a common spacing, <b>clip</b> HU to the dataset's 0.5–99.5 percentiles and <b>z-score</b> normalize.</p>`},
bn:{t:'৬ · CT, Hounsfield Unit, NIfTI', b:`
<p>CT স্ক্যানার মাপে শরীরের প্রতিটা ছোট্ট ঘনক কতটা X-ray শোষণ করে, আর সেটাকে <b>Hounsfield Unit</b>-এ বদলায়: পানি = 0, বাতাস = −1000, হাড় অনেক বেশি।</p>
<div class="math"><span class="f">HU = 1000 · (μ − μ<sub>water</sub>) / (μ<sub>water</sub> − μ<sub>air</sub>)</span><button class="mb" data-b="0"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<div class="math"><span class="f">gray = clip( (HU − (L − W/2)) / W , 0, 1 )</span><button class="mb" data-b="1"><span class="en">Core idea</span><span class="bn">মূল ভাবনা</span></button></div>
<p>ফাইল সাধারণত <b>NIfTI</b> (.nii.gz): 3D অ্যারে আর হেডারে <b>spacing</b> (প্রতি voxel কত mm) ও <b>affine</b> (voxel → বাস্তব অবস্থান)। হাসপাতাল রাখে <b>DICOM</b> (প্রতি স্লাইস একটা ফাইল, রোগীর তথ্যসহ); গবেষণায় DICOM → NIfTI করা হয় (যেমন dcm2niix) আর রোগীর পরিচয় মুছে ফেলা হয়। ট্রেনিং-এর আগে nnU-Net-ধাঁচের pipeline সব ছবি একই spacing-এ <b>resample</b> করে, HU-কে 0.5–99.5 percentile-এ <b>clip</b> করে আর <b>z-score</b> normalize করে।</p>`},
basics:[
{en:{t:'HU = a density thermometer', s:`<p>A thermometer is set so that freezing water reads 0 °C. The HU scale is set the same way: water reads 0, air reads −1000. Fat is slightly below 0, organs a bit above, bone far above. So you can guess the tissue from the number, a bit like guessing the weather from the temperature.</p>`},
 bn:{t:'HU = ঘনত্বের থার্মোমিটার', s:`<p>থার্মোমিটার এমনভাবে বানানো যে জমা পানিতে 0 °C দেখায়। HU স্কেলও তেমনি: পানি 0, বাতাস −1000। চর্বি 0-র একটু নিচে, অঙ্গ একটু উপরে, হাড় অনেক উপরে। তাই সংখ্যা দেখে টিস্যু আন্দাজ করা যায় — তাপমাত্রা দেখে আবহাওয়া আন্দাজ করার মতো।</p>`}},
{en:{t:'Window/level = sunglasses', s:`<p>A screen shows about 256 grey levels, but CT has thousands of HU values. A window chooses which slice of the HU range to stretch across those greys. Abdomen window (L 40, W 400): organs get clear contrast, bone is just white. Bone window (L 400, W 1800): bone detail appears, organs look the same grey. Like choosing sunglasses for the beach or for the snow. Try the presets in the animation.</p>`},
 bn:{t:'Window/level = সানগ্লাস', s:`<p>স্ক্রিন প্রায় ২৫৬টা ধূসর মাত্রা দেখায়, কিন্তু CT-তে হাজারো HU মান। Window ঠিক করে HU-র কোন অংশটা ওই ধূসরগুলোতে ছড়ানো হবে। Abdomen window (L 40, W 400): অঙ্গ পরিষ্কার, হাড় শুধু সাদা। Bone window (L 400, W 1800): হাড়ের ডিটেইল আসে, অঙ্গ সব এক ধূসর। সমুদ্রসৈকত আর বরফের জন্য আলাদা সানগ্লাস বাছার মতো। অ্যানিমেশনে preset চেপে দেখুন।</p>`}},
{en:{t:'Affine = seat number to real place', s:`<p>A voxel index (row, column, slice) is like a stadium seat number. It means nothing unless you know where the stadium is and which way it faces. The affine is that map: it turns (i, j, k) into a real position in millimetres and direction. Lose it, or save a mask with a different one, and your mask sits in the wrong place. Also: "slice 0" is not always the head. Always use world coordinates for "up".</p>`},
 bn:{t:'Affine = সিট নম্বর থেকে আসল জায়গা', s:`<p>Voxel index (সারি, কলাম, স্লাইস) স্টেডিয়ামের সিট নম্বরের মতো। স্টেডিয়াম কোথায় আর কোন দিকে মুখ করা — না জানলে নম্বরের মানে নেই। Affine সেই ম্যাপ: (i, j, k)-কে বাস্তব অবস্থান (mm) আর দিকে বদলায়। হারালে, বা অন্য affine দিয়ে মাস্ক সেভ করলে, মাস্ক ভুল জায়গায় বসে। আর "স্লাইস 0" সবসময় মাথা না — "উপর" বুঝতে সবসময় world coordinate ব্যবহার করুন।</p>`}}
]},

{id:'vert', anim:'vert',
en:{t:'7 · Vertebrae and post-processing', b:`
<p>24 mobile vertebrae: C1–C7, T1–T12 (each carries a rib), L1–L5, then the sacrum. AI masks make three kinds of mistakes: <b>stray blobs</b>, <b>fragments</b> split from their vertebra, and <b>wrong level numbers</b>. A good post-processing script fixes all three; even then, the thoracolumbar levels (T12, L1) usually score lowest.</p>
<p>Step through the animation: remove islands → merge fragments → sort by height in world coordinates → anchor at L5 (just above the sacrum) → renumber upward.</p>
<p><b>Why T12/L1 is hardest:</b> they look alike, the rib on T12 is the main clue, about 1 in 10 people have a variant count, and a mislabel there costs Dice in two classes at once. <b>Improvements:</b> rib masks, CT intensity at the disc gap (ShapeKit's <code>shapekit_pro</code>), size/spacing priors, and "flag for review" when unsure.</p>`},
bn:{t:'৭ · কশেরুকা আর post-processing', b:`
<p>২৪টা সচল কশেরুকা: C1–C7, T1–T12 (প্রতিটায় পাঁজর), L1–L5, তারপর sacrum। AI মাস্ক তিন রকম ভুল করে: <b>আলগা টুকরো</b>, কশেরুকা থেকে <b>ভেঙে যাওয়া অংশ</b>, আর <b>ভুল নম্বর</b>। ভালো post-processing স্ক্রিপ্ট তিনটাই ঠিক করে; তবু সাধারণত thoracolumbar level (T12, L1) সবচেয়ে কম স্কোর পায়।</p>
<p>অ্যানিমেশনে ধাপে ধাপে দেখুন: দ্বীপ মোছা → ভাঙা অংশ জোড়া → world coordinate-এ উচ্চতা অনুযায়ী সাজানো → L5-এ (sacrum-এর ঠিক উপরে) নোঙর → উপরের দিকে নতুন নম্বর।</p>
<p><b>T12/L1 কেন সবচেয়ে কঠিন:</b> দুটো দেখতে প্রায় এক, T12-এর পাঁজরই মূল সূত্র, প্রায় ১০ জনে ১ জনের গঠন আলাদা, আর সেখানে ভুল নাম দুই class-এরই Dice কমায়। <b>উন্নতি:</b> পাঁজরের মাস্ক, ডিস্কের ফাঁকে CT-র ঘনত্ব (ShapeKit-এর <code>shapekit_pro</code>), আকার/দূরত্বের নিয়ম, আর অনিশ্চিত হলে "রিভিউয়ের জন্য চিহ্নিত"।</p>`},
basics:[
{en:{t:'Connected components = islands', s:`<p>Colour the sea blue on a map. Every separate piece of land is an island. A big island next to the spine column is a real vertebra; a tiny island floating in the belly is almost certainly a prediction error. scipy.ndimage.label numbers every island for you; then you keep, delete or reassign by size and position.</p>`},
 bn:{t:'Connected components = দ্বীপ', s:`<p>ম্যাপে সমুদ্র নীল রং করুন। প্রতিটা আলাদা ভূখণ্ড একটা দ্বীপ। মেরুদণ্ডের পাশে বড় দ্বীপ = আসল কশেরুকা; পেটের মধ্যে ভাসমান ছোট্ট দ্বীপ = প্রায় নিশ্চিত ভুল। scipy.ndimage.label প্রতিটা দ্বীপকে নম্বর দেয়; তারপর আকার আর অবস্থান দেখে রাখুন, মুছুন বা অন্যকে দিন।</p>`}},
{en:{t:'Anchor counting = counting floors from the ground', s:`<p>You want to know which floor a window is on, but the top of the building is hidden in clouds. Count from the ground floor up. Abdominal CTs usually cut off the neck but show the pelvis, so the sacrum is the ground floor and L5 is the first floor. Count upward from there. One danger: if two floors are merged into one blob, every count above it shifts by one, so only renumber when bodies separate cleanly.</p>`},
 bn:{t:'নোঙর গণনা = নিচতলা থেকে তলা গোনা', s:`<p>একটা জানালা কোন তলায় জানতে চান, কিন্তু ভবনের উপরটা মেঘে ঢাকা। নিচতলা থেকে উপরে গুনুন। পেটের CT-তে সাধারণত ঘাড় কাটা পড়ে কিন্তু কোমর দেখা যায়, তাই sacrum নিচতলা, L5 প্রথম তলা — ওখান থেকে উপরে গুনুন। বিপদ: দুটো তলা একটা টুকরোয় মিশে গেলে উপরের সব গণনা এক ঘর সরে যায় — তাই শরীরগুলো পরিষ্কার আলাদা হলেই কেবল নতুন নম্বর দিন।</p>`}},
{en:{t:'T12 vs L1 = twins with one difference', s:`<p>Identical twins, but one always wears a scarf. T12 and L1 are almost the same shape and size; the "scarf" is the last rib attached to T12. A method that only sees vertebra masks cannot see the scarf. A method that sees rib masks or the CT image can.</p>`},
 bn:{t:'T12 বনাম L1 = একটাই পার্থক্যের যমজ', s:`<p>একই রকম যমজ, কিন্তু একজন সবসময় মাফলার পরে। T12 আর L1 প্রায় একই আকার; "মাফলার" হলো T12-এ লাগানো শেষ পাঁজর। যে পদ্ধতি শুধু কশেরুকার মাস্ক দেখে, সে মাফলার দেখে না। যে পাঁজরের মাস্ক বা CT ছবি দেখে, সে দেখে।</p>`}}
]},

{id:'loop', anim:'loop',
en:{t:'8 · BodyMaps: AI labels, radiologists correct', b:`
<p>BodyMaps is Zhou's project for a detailed 3D map of the body from CT, aimed at early cancer detection. Its dataset, <b>AbdomenAtlas</b>, grew from 8,448 CTs (AbdomenAtlas-8K, NeurIPS 2023) to 45,000+ CTs with 142 structures from 145 hospitals (JHU, 2025).</p>
<p>The trick is the loop in the animation: three AI models predict, an attention map flags likely errors, radiologists fix only those regions, the models retrain. JHU reported ~500× faster annotation for organs and ~10× for tumours. For AbdomenAtlas-8K: three weeks instead of an estimated 1,600 weeks for one annotator.</p>
<p>Other parts: <b>SuPreM</b> (pretrained models), <b>Universal Model</b> (one model with text prompts for many organs), <b>Touchstone</b> (fair benchmarking), <b>ShapeKit</b> (shape post-processing), tumour work (<b>DiffTumor</b>, <b>PanTS</b>, <b>RadGPT</b>, <b>CancerVerse</b>). Shape post-processing (ShapeKit) is the last clean-up step in this loop.</p>`},
bn:{t:'৮ · BodyMaps: AI লেবেল করে, রেডিওলজিস্ট ঠিক করেন', b:`
<p>BodyMaps হলো CT থেকে শরীরের বিস্তারিত 3D ম্যাপ বানানোর জৌ-এর প্রকল্প, লক্ষ্য প্রাথমিক পর্যায়ে ক্যান্সার শনাক্ত করা। এর ডেটাসেট <b>AbdomenAtlas</b> ৮,৪৪৮ CT (AbdomenAtlas-8K, NeurIPS 2023) থেকে বেড়ে ১৪৫টা হাসপাতালের ৪৫,০০০+ CT, ১৪২টা অঙ্গ (JHU, 2025)।</p>
<p>কৌশল হলো অ্যানিমেশনের লুপ: তিনটা AI মডেল অনুমান করে, attention map সম্ভাব্য ভুল চিহ্নিত করে, রেডিওলজিস্ট শুধু সেগুলো ঠিক করেন, মডেল আবার ট্রেন হয়। JHU জানিয়েছে অঙ্গে ~৫০০ গুণ, টিউমারে ~১০ গুণ দ্রুত। AbdomenAtlas-8K: একজন annotator-এর আনুমানিক ১,৬০০ সপ্তাহের বদলে তিন সপ্তাহ।</p>
<p>অন্যান্য অংশ: <b>SuPreM</b> (pretrained মডেল), <b>Universal Model</b> (text prompt দিয়ে এক মডেলে অনেক অঙ্গ), <b>Touchstone</b> (ন্যায্য benchmark), <b>ShapeKit</b> (আকৃতি ঠিক করা), টিউমার নিয়ে কাজ (<b>DiffTumor</b>, <b>PanTS</b>, <b>RadGPT</b>, <b>CancerVerse</b>)। আকৃতির post-processing (ShapeKit) এই লুপের শেষ পরিষ্কারের ধাপ।</p>`},
basics:[
{en:{t:'Pseudo labels', s:`<p>Answers written by a clever student (the AI) before the teacher checks them. Mostly right, sometimes confidently wrong. Training on unchecked pseudo labels is cheap but risky; BodyMaps reduces the risk by checking the flagged parts with radiologists.</p>`},
 bn:{t:'Pseudo label', s:`<p>একজন চালাক ছাত্রের (AI) লেখা উত্তর, শিক্ষক এখনো দেখেননি। বেশিরভাগ ঠিক, মাঝে মাঝে আত্মবিশ্বাসী ভুল। যাচাই না করা pseudo label-এ ট্রেন করা সস্তা কিন্তু ঝুঁকিপূর্ণ; BodyMaps চিহ্নিত অংশগুলো রেডিওলজিস্টকে দিয়ে যাচাই করিয়ে ঝুঁকি কমায়।</p>`}},
{en:{t:'Label bias', s:`<p>If one student writes the whole answer key, his habitual mistakes become "correct" answers, and every student trained on that key learns them. Using three different models (different habits) and a human reviewer makes the key much more trustworthy.</p>`},
 bn:{t:'Label bias', s:`<p>একজন ছাত্র পুরো উত্তরপত্র লিখলে তার অভ্যাসগত ভুলগুলো "ঠিক উত্তর" হয়ে যায়, আর সেই উত্তরপত্রে শেখা সবাই সেই ভুল শেখে। তিনটা আলাদা মডেল (আলাদা অভ্যাস) আর একজন মানুষ যাচাইকারী থাকলে উত্তরপত্র অনেক বিশ্বাসযোগ্য হয়।</p>`}},
{en:{t:'Active learning', s:`<p>A teacher with little time doesn't re-mark every sheet; she checks the ones where students disagreed most. Active learning asks humans to label only the most informative or most uncertain cases. Zhou's 2017 CVPR paper and AbdomenAtlas-8K are both active-learning work.</p>`},
 bn:{t:'Active learning', s:`<p>সময় কম এমন শিক্ষক সব খাতা আবার দেখেন না; যেখানে ছাত্রদের উত্তর সবচেয়ে বেশি আলাদা, সেগুলো দেখেন। Active learning মানুষকে দিয়ে শুধু সবচেয়ে তথ্যবহুল বা সবচেয়ে অনিশ্চিত কেসগুলো লেবেল করায়। জৌ-এর ২০১৭ CVPR পেপার আর AbdomenAtlas-8K দুটোই active learning-এর কাজ।</p>`}}
]},

{id:'transfer', anim:'transfer',
en:{t:'9 · Transfer learning and SuPreM', b:`
<p><b>Pretraining</b> teaches a model general skills on a big dataset; <b>fine-tuning</b> adapts it to your small task. In 2D, ImageNet pretraining is standard. In 3D medical imaging there was no labeled "ImageNet", so people used self-supervised pretraining. <b>SuPreM</b> (ICLR 2024 oral) built AbdomenAtlas 1.1 (9,262 CTs, 25 structures) and showed supervised pretraining transfers better and far cheaper: 21 CTs, 672 masks and 40 GPU hours matched a model trained with 5,050 CTs and 1,152 GPU hours.</p>
<p>Fine-tuning choices: <b>full fine-tune</b> (all weights, small learning rate), <b>freeze encoder</b> then unfreeze, <b>linear probing</b> (only the head), or parameter-efficient methods (<b>LoRA</b>, adapters) for large models.</p>
<p><b>Weaknesses to discuss:</b> AI-made labels in pretraining (bias), possible patient overlap between pretraining and test data, comparisons that differ in architecture and data size, and abdomen-CT-only evidence.</p>`},
bn:{t:'৯ · Transfer learning আর SuPreM', b:`
<p><b>Pretraining</b> বড় ডেটাসেটে মডেলকে সাধারণ দক্ষতা শেখায়; <b>fine-tuning</b> সেটাকে আপনার ছোট কাজে মানিয়ে নেয়। 2D-তে ImageNet pretraining স্ট্যান্ডার্ড। 3D মেডিকেলে লেবেলসহ "ImageNet" ছিল না, তাই self-supervised pretraining চলত। <b>SuPreM</b> (ICLR 2024 oral) AbdomenAtlas 1.1 (৯,২৬২ CT, ২৫ অঙ্গ) বানিয়ে দেখাল supervised pretraining ভালো transfer হয় আর অনেক সস্তা: ২১টা CT, ৬৭২টা মাস্ক আর ৪০ GPU-ঘণ্টা — ৫,০৫০ CT ও ১,১৫২ GPU-ঘণ্টার মডেলের সমান।</p>
<p>Fine-tuning-এর পথ: <b>full fine-tune</b> (সব weight, ছোট learning rate), <b>encoder freeze</b> করে পরে খোলা, <b>linear probing</b> (শুধু head), বা বড় মডেলে <b>LoRA</b>/adapter।</p>
<p><b>দুর্বলতা নিয়ে আলোচনা:</b> pretraining-এ AI-বানানো লেবেল (bias), pretraining আর test-এ একই রোগী থাকার সম্ভাবনা, আর্কিটেকচার ও ডেটার আকারে আলাদা তুলনা, আর শুধু পেটের CT-র প্রমাণ।</p>`},
basics:[
{en:{t:'Pretrain + fine-tune = an experienced driver', s:`<p>Someone who has driven a car for ten years learns to drive a truck in a week. A beginner needs months. The ten years are the pretraining: general skills (steering, reading the road). The week is fine-tuning: the truck's specifics. Pretrained weights are those ten years of experience, stored as numbers.</p>`},
 bn:{t:'Pretrain + fine-tune = অভিজ্ঞ ড্রাইভার', s:`<p>দশ বছর গাড়ি চালানো লোক এক সপ্তাহে ট্রাক চালানো শেখে। নতুনের লাগে কয়েক মাস। দশ বছর হলো pretraining: সাধারণ দক্ষতা (স্টিয়ারিং, রাস্তা পড়া)। এক সপ্তাহ fine-tuning: ট্রাকের খুঁটিনাটি। Pretrained weight হলো সেই দশ বছরের অভিজ্ঞতা, সংখ্যা হিসেবে জমা।</p>`}},
{en:{t:'Supervised vs self-supervised', s:`<p><b>Supervised</b>: learning with an answer key (labels). <b>Self-supervised</b>: no answer key, so you invent puzzles from the data itself: hide a piece and guess it (MAE), restore a corrupted CT (Zhou's Models Genesis), or recognize two crops of the same image (SimCLR, DINO). Self-supervised needs no labels but usually more data and compute; supervised needs labels but learns exactly the right features.</p>`},
 bn:{t:'Supervised বনাম self-supervised', s:`<p><b>Supervised</b>: উত্তরপত্র (লেবেল) দেখে শেখা। <b>Self-supervised</b>: উত্তরপত্র নেই, তাই ডেটা থেকেই ধাঁধা বানানো: একটা অংশ লুকিয়ে অনুমান (MAE), নষ্ট করা CT আবার ঠিক করা (জৌ-এর Models Genesis), বা একই ছবির দুটো টুকরো চেনা (SimCLR, DINO)। Self-supervised-এ লেবেল লাগে না কিন্তু সাধারণত বেশি ডেটা ও কম্পিউট; supervised-এ লেবেল লাগে কিন্তু ঠিক দরকারি feature শেখে।</p>`}}
]},

{id:'leak', anim:'leak',
en:{t:'10 · Data leakage', b:`
<p>A real case: a 3D CNN on ADNI fMRI reached 100% validation accuracy by epoch 14 on 191,428 fMRI volumes. The reason: frames from the same person are nearly identical, and a random frame-level split put almost every person on both sides. The model learned <i>who</i>, not <i>which disease</i>. Press "Random frame split", then "Subject split".</p>
<p><b>Other leakage types to check:</b> the same patient in two public datasets that were merged; preprocessing statistics (mean, std, PCA) computed on all data before splitting; tuning hyper-parameters on the test set; augmented copies of a test image in training; time leakage (training on scans taken after the test scan); site leakage (model learns the hospital, not the disease).</p>
<p><b>Warning signs:</b> validation ≥ training accuracy, near-perfect results very early, performance that collapses on an external hospital.</p>`},
bn:{t:'১০ · Data leakage', b:`
<p>একটা আসল ঘটনা: ADNI fMRI-তে একটা 3D CNN ১৯১,৪২৮টা volume-এ epoch 14-এর মধ্যে 100% validation accuracy পেয়েছিল। কারণ: একই মানুষের frame প্রায় হুবহু এক, আর এলোমেলো frame-ভিত্তিক ভাগে প্রায় সবাই দুই দিকেই ছিল। মডেল শিখেছে <i>কে</i>, <i>কোন রোগ</i> না। "Random frame split" চাপুন, তারপর "Subject split"।</p>
<p><b>আরও যে leakage খুঁজবেন:</b> মেশানো দুটো পাবলিক ডেটাসেটে একই রোগী; ভাগ করার আগে সব ডেটায় preprocessing-এর পরিসংখ্যান (mean, std, PCA) হিসাব; test set দেখে hyper-parameter ঠিক করা; test ছবির augment করা কপি ট্রেনিং-এ; সময়ের leakage (test-এর পরের স্ক্যান দিয়ে ট্রেনিং); হাসপাতাল leakage (মডেল রোগ না, হাসপাতাল চেনে)।</p>
<p><b>সতর্ক সংকেত:</b> validation ≥ training, খুব তাড়াতাড়ি প্রায় নিখুঁত ফল, অন্য হাসপাতালের ডেটায় ধস।</p>`},
basics:[
{en:{t:'Leakage = a leaked question paper', s:`<p>If the exam questions were in the practice set, a 100% score shows memory, not understanding. fMRI frames from one person are like 200 photos of the same face taken one second apart. Put some in practice and some in the exam, and the model only has to recognize the face.</p>`},
 bn:{t:'Leakage = ফাঁস হওয়া প্রশ্নপত্র', s:`<p>পরীক্ষার প্রশ্ন যদি অনুশীলনেই থাকে, ১০০% পাওয়া মানে মুখস্থ, বোঝা না। একজনের fMRI frame যেন এক সেকেন্ড পর পর তোলা একই মুখের ২০০টা ছবি। কিছু অনুশীলনে, কিছু পরীক্ষায় দিলে মডেলকে শুধু মুখটা চিনলেই হয়।</p>`}},
{en:{t:'Group K-fold', s:`<p>Split the data into K groups by <b>person</b>, not by image. Train on K−1 groups, test on the one left out, rotate K times, report the mean and spread. In scikit-learn: GroupKFold or StratifiedGroupKFold with groups = subject IDs. Always assert that no subject appears on both sides.</p>`},
 bn:{t:'Group K-fold', s:`<p>ডেটাকে ছবি দিয়ে না, <b>মানুষ</b> দিয়ে K ভাগে ভাগ করুন। K−1 ভাগে ট্রেন, বাকি একটায় টেস্ট, K বার ঘুরিয়ে গড় আর বিস্তার রিপোর্ট। scikit-learn-এ: GroupKFold বা StratifiedGroupKFold, groups = subject ID। সবসময় assert করুন কোনো subject দুই দিকে নেই।</p>`}}
]},

{id:'map', anim:'map',
en:{t:'11 · Model zoo: every model, animated', b:`
<p>Pick any model on the left, from a single neuron up to diffusion, CLIP, SAM and language models, and press Play: boxes light up in the order data flows, with a caption for each step and the Python code to create the model. Below, every model card has a \"See it work\" button. Segmentation is one task among many; filter the cards by task to see which models are used where. Rule of thumb: <b>CNNs</b> (U-Net family) are still the strongest default for 3D medical segmentation with limited data; <b>Transformers</b> help with global context and large data; <b>foundation models</b> (SAM/MedSAM, TotalSegmentator, UNI, RETFound) give strong starting points; <b>diffusion models</b> synthesize data; <b>vision-language models</b> link images and reports.</p>
<p><b>Sectors:</b> radiology (CT, MRI, X-ray), pathology (gigapixel whole-slide images, multiple-instance learning), dermatology (photos), ophthalmology (retina photos, OCT), cardiology (ECG, echo), endoscopy (video), dentistry. Outside medicine the same ideas run self-driving cars, satellite mapping and factory inspection.</p>`},
bn:{t:'১১ · মডেল চিড়িয়াখানা: প্রতিটা মডেল, অ্যানিমেশনে', b:`
<p>বাম দিক থেকে যেকোনো মডেল বাছুন — একটা neuron থেকে diffusion, CLIP, SAM আর language model পর্যন্ত — তারপর Play চাপুন: ডেটা যে ক্রমে যায় সেভাবে বাক্স জ্বলে, প্রতিটা ধাপে ব্যাখ্যা, আর মডেল বানানোর Python কোড। নিচে প্রতিটা মডেল কার্ডে \"কীভাবে কাজ করে দেখুন\" বোতাম। Segmentation অনেক কাজের একটা; কাজ অনুযায়ী কার্ড ফিল্টার করুন। মোটা দাগে: সীমিত ডেটায় 3D মেডিকেল segmentation-এ <b>CNN</b> (U-Net পরিবার) এখনো সবচেয়ে শক্তিশালী ডিফল্ট; <b>Transformer</b> বিশ্বব্যাপী প্রসঙ্গ আর বড় ডেটায় সাহায্য করে; <b>foundation model</b> (SAM/MedSAM, TotalSegmentator, UNI, RETFound) শক্ত শুরু দেয়; <b>diffusion model</b> ডেটা তৈরি করে; <b>vision-language model</b> ছবি আর রিপোর্ট জোড়ে।</p>
<p><b>খাত:</b> রেডিওলজি (CT, MRI, X-ray), প্যাথলজি (gigapixel slide, multiple-instance learning), ডার্মাটোলজি (ছবি), চক্ষু (রেটিনা ছবি, OCT), হৃদরোগ (ECG, echo), এন্ডোস্কোপি (ভিডিও), দন্ত। চিকিৎসার বাইরে একই আইডিয়া চালায় স্বয়ংক্রিয় গাড়ি, স্যাটেলাইট ম্যাপিং আর কারখানার পরিদর্শন।</p>`},
basics:[
{en:{t:'CNN vs Transformer', s:`<p>A CNN is like reading a page through a magnifying glass, moving it around: great at local detail, builds the big picture slowly. A Transformer reads the whole page at once and lets every word look at every other word: great at long-range relations but needs lots of data and memory (cost grows with the square of the number of patches). Hybrids (Swin UNETR, MedNeXt-style large-kernel CNNs) try to get both.</p>`},
 bn:{t:'CNN বনাম Transformer', s:`<p>CNN যেন আতশ কাচ দিয়ে পাতা পড়া, কাচটা সরিয়ে সরিয়ে: স্থানীয় ডিটেইলে দারুণ, বড় ছবি ধীরে গড়ে। Transformer পুরো পাতা একসাথে পড়ে, প্রতিটা শব্দ বাকি সব শব্দকে দেখে: দূরের সম্পর্কে দারুণ, কিন্তু অনেক ডেটা আর মেমরি লাগে (patch সংখ্যার বর্গ অনুযায়ী খরচ বাড়ে)। Hybrid (Swin UNETR, MedNeXt-ধাঁচের বড়-kernel CNN) দুটোই পেতে চায়।</p>`}},
{en:{t:'Foundation model', s:`<p>A model pretrained on a huge, broad dataset so it can be adapted to many tasks with little extra data, like a general doctor who can specialise quickly. Examples: SAM / MedSAM (segment anything you point at), TotalSegmentator (100+ CT structures out of the box), UNI (pathology), RETFound (retina), and SuPreM-style pretrained CT backbones.</p>`},
 bn:{t:'Foundation model', s:`<p>বিশাল ও বৈচিত্র্যময় ডেটায় pretrain করা মডেল, যাকে অল্প ডেটায় অনেক কাজে মানানো যায় — যেন একজন সাধারণ ডাক্তার যিনি দ্রুত বিশেষজ্ঞ হতে পারেন। উদাহরণ: SAM / MedSAM (যেটা দেখাবেন সেটাই segment), TotalSegmentator (১০০+ CT অঙ্গ সরাসরি), UNI (প্যাথলজি), RETFound (রেটিনা), আর SuPreM-ধাঁচের pretrained CT backbone।</p>`}}
]},

{id:'choose', anim:'pick',
en:{t:'12 · How to choose a model', b:`
<p>Researchers don't pick the newest model; they pick the <b>strongest simple baseline</b> first, then justify anything more complex with an ablation. Use the picker: answer four questions and read the recommendation.</p>
<p><b>Decision order:</b> (1) task and output type; (2) 2D or 3D, image size, memory; (3) how many labeled cases; (4) is there a pretrained model for this domain; (5) compute and inference-time limits; (6) what the community benchmark (e.g. Touchstone, Medical Segmentation Decathlon) says. Always include <b>nnU-Net</b> as a baseline for segmentation; reviewers expect it.</p>`},
bn:{t:'১২ · মডেল কীভাবে বাছবেন', b:`
<p>গবেষক নতুনতম মডেল বাছেন না; আগে <b>সবচেয়ে শক্তিশালী সরল baseline</b> নেন, তারপর জটিল কিছু ব্যবহার করলে ablation দিয়ে প্রমাণ করেন। পিকার ব্যবহার করুন: চারটা প্রশ্নের উত্তর দিয়ে সুপারিশ পড়ুন।</p>
<p><b>সিদ্ধান্তের ক্রম:</b> (১) কাজ আর output-এর ধরন; (২) 2D না 3D, ছবির আকার, মেমরি; (৩) কয়টা লেবেলসহ কেস; (৪) এই ক্ষেত্রে pretrained মডেল আছে কি না; (৫) কম্পিউট আর inference সময়ের সীমা; (৬) কমিউনিটি benchmark (Touchstone, Medical Segmentation Decathlon) কী বলে। Segmentation-এ সবসময় <b>nnU-Net</b> baseline রাখুন; reviewer আশা করেন।</p>`},
basics:[
{en:{t:'Baseline and ablation', s:`<p>A <b>baseline</b> is the honest competitor you must beat, trained as well as your own method. An <b>ablation</b> removes one piece of your method at a time to prove each piece helps: "full model 90.1, without SE 88.4, without deep supervision 89.0". Without ablations, a reviewer cannot tell which idea did the work.</p>`},
 bn:{t:'Baseline আর ablation', s:`<p><b>Baseline</b> হলো সৎ প্রতিদ্বন্দ্বী যাকে হারাতে হবে, আপনার পদ্ধতির মতোই যত্নে ট্রেন করা। <b>Ablation</b> আপনার পদ্ধতি থেকে একবারে একটা অংশ বাদ দিয়ে দেখায় প্রতিটা অংশ কাজে লাগে: "পূর্ণ মডেল 90.1, SE ছাড়া 88.4, deep supervision ছাড়া 89.0"। Ablation না থাকলে reviewer বুঝবেন না কোন আইডিয়া আসলে কাজ করল।</p>`}}
]},

{id:'exp', anim:'folds',
en:{t:'13 · Experiments done right', b:`
<p>Results are only as good as the protocol. A sound medical-AI experiment has:</p>
<ul><li><b>Splits by patient</b>, fixed and saved before any training; a <b>held-out test set</b> touched once at the end.</li>
<li><b>K-fold cross-validation</b> (usually 5) when data is small, reporting mean ± std across folds.</li>
<li><b>External validation</b> on another hospital or scanner, the strongest evidence of generalization.</li>
<li><b>Strong baselines</b> trained with equal care, and <b>ablations</b> for every component.</li>
<li><b>Statistics:</b> 95% confidence intervals by bootstrapping cases; paired tests (Wilcoxon signed-rank) when comparing two methods on the same cases; correct for multiple comparisons.</li>
<li><b>Reproducibility:</b> fixed seeds, logged configs and versions, released code and weights; follow reporting guidelines such as CLAIM or TRIPOD+AI.</li>
<li><b>Failure analysis:</b> show worst cases and why they fail, per class and per subgroup (sex, age, scanner).</li></ul>`},
bn:{t:'১৩ · ঠিকভাবে পরীক্ষা চালানো', b:`
<p>ফল কেবল প্রোটোকলের মতোই ভালো। সঠিক মেডিকেল-AI পরীক্ষায় থাকে:</p>
<ul><li><b>রোগী অনুযায়ী ভাগ</b>, ট্রেনিং-এর আগেই স্থির করে সেভ করা; একটা <b>আলাদা test set</b>, শেষে একবারই ছোঁয়া।</li>
<li>ডেটা কম হলে <b>K-fold cross-validation</b> (সাধারণত ৫), fold জুড়ে mean ± std।</li>
<li>অন্য হাসপাতাল বা স্ক্যানারে <b>external validation</b> — সাধারণীকরণের সবচেয়ে শক্ত প্রমাণ।</li>
<li>সমান যত্নে ট্রেন করা <b>শক্তিশালী baseline</b>, আর প্রতিটা অংশের <b>ablation</b>।</li>
<li><b>পরিসংখ্যান:</b> কেস bootstrap করে 95% confidence interval; একই কেসে দুই পদ্ধতি তুলনায় paired test (Wilcoxon signed-rank); একাধিক তুলনার সংশোধন।</li>
<li><b>পুনরুৎপাদনযোগ্যতা:</b> স্থির seed, config আর version লগ, কোড ও weight প্রকাশ; CLAIM বা TRIPOD+AI-এর মতো রিপোর্টিং নির্দেশিকা।</li>
<li><b>ব্যর্থতা বিশ্লেষণ:</b> সবচেয়ে খারাপ কেস আর কারণ, প্রতি class ও প্রতি subgroup (লিঙ্গ, বয়স, স্ক্যানার)।</li></ul>`},
basics:[
{en:{t:'Bootstrap confidence interval', s:`<p>You have Dice scores for 100 test cases. Draw 100 cases <i>with replacement</i> (some repeat, some are missing), compute the mean, and repeat 1,000 times. The middle 95% of those 1,000 means is your 95% confidence interval. It answers: "if we had a different 100 patients, how much would our average move?" Narrow interval = trustworthy.</p>`},
 bn:{t:'Bootstrap confidence interval', s:`<p>১০০টা test কেসের Dice আছে। <i>ফেরত রেখে</i> ১০০টা কেস তুলুন (কিছু দুবার, কিছু বাদ), গড় নিন, ১,০০০ বার করুন। সেই ১,০০০ গড়ের মাঝের 95% হলো 95% confidence interval। এটা বলে: "অন্য ১০০ জন রোগী হলে আমাদের গড় কতটা নড়ত?" সরু interval = বিশ্বাসযোগ্য।</p>`}},
{en:{t:'Paired test', s:`<p>Two cooks cook the same 30 dishes; judges score each pair. Comparing the pairs dish-by-dish is far more sensitive than comparing the two averages, because dish difficulty cancels out. The Wilcoxon signed-rank test does exactly that for two models on the same test cases.</p>`},
 bn:{t:'Paired test', s:`<p>দুজন রাঁধুনি একই ৩০টা পদ রাঁধলেন; বিচারক প্রতি জোড়া নম্বর দেন। পদ ধরে ধরে জোড়ায় তুলনা দুই গড় তুলনার চেয়ে অনেক সংবেদনশীল, কারণ পদের কাঠিন্য কাটাকাটি হয়ে যায়। একই test কেসে দুই মডেলের জন্য Wilcoxon signed-rank test ঠিক এটাই করে।</p>`}}
]},

{id:'deploy', anim:'deploy',
en:{t:'14 · From notebook to hospital: deployment', b:`
<p>A model in a Jupyter notebook helps nobody until it runs safely where doctors work. Step through the pipeline.</p>
<ul><li><b>Export:</b> TorchScript or <b>ONNX</b> so the model runs without your training code.</li>
<li><b>Optimize:</b> FP16 / INT8 quantization, <b>TensorRT</b> or ONNX Runtime; sliding-window size and overlap tuned for speed.</li>
<li><b>Package:</b> a Docker image with fixed versions; <b>MONAI Deploy</b> app packages are designed for medical imaging.</li>
<li><b>Serve:</b> FastAPI for simple services; <b>NVIDIA Triton</b> for many models and GPUs; batch jobs for large datasets (like ShapeKit over 45,000 CTs).</li>
<li><b>Integrate:</b> receive <b>DICOM</b> from the hospital PACS, return results as DICOM-SEG or structured reports; HL7/FHIR for the health record.</li>
<li><b>Monitor:</b> input drift (new scanner, new protocol), output drift, failure rate, radiologist overrides; a feedback loop for retraining.</li>
<li><b>Regulate:</b> clinical AI is Software as a Medical Device (FDA 510(k)/De Novo in the US, CE marking under the EU MDR); privacy laws (HIPAA, GDPR) require de-identification and access control.</li></ul>`},
bn:{t:'১৪ · নোটবুক থেকে হাসপাতাল: deployment', b:`
<p>Jupyter নোটবুকের মডেল কারো কাজে আসে না যতক্ষণ না ডাক্তাররা যেখানে কাজ করেন সেখানে নিরাপদে চলে। pipeline ধাপে ধাপে দেখুন।</p>
<ul><li><b>Export:</b> TorchScript বা <b>ONNX</b> — ট্রেনিং কোড ছাড়াই মডেল চলে।</li>
<li><b>Optimize:</b> FP16 / INT8 quantization, <b>TensorRT</b> বা ONNX Runtime; গতির জন্য sliding-window সাইজ আর overlap ঠিক করা।</li>
<li><b>Package:</b> নির্দিষ্ট version-সহ Docker image; মেডিকেল ইমেজিং-এর জন্য <b>MONAI Deploy</b> app package।</li>
<li><b>Serve:</b> সহজ সার্ভিসে FastAPI; অনেক মডেল ও GPU-তে <b>NVIDIA Triton</b>; বড় ডেটাসেটে batch job (যেমন ৪৫,০০০ CT-তে ShapeKit)।</li>
<li><b>Integrate:</b> হাসপাতালের PACS থেকে <b>DICOM</b> নেওয়া, ফল DICOM-SEG বা structured report হিসেবে ফেরত; স্বাস্থ্য রেকর্ডে HL7/FHIR।</li>
<li><b>Monitor:</b> ইনপুট drift (নতুন স্ক্যানার, নতুন প্রোটোকল), output drift, ব্যর্থতার হার, রেডিওলজিস্টের override; পুনঃট্রেনিং-এর feedback loop।</li>
<li><b>Regulate:</b> ক্লিনিক্যাল AI হলো Software as a Medical Device (যুক্তরাষ্ট্রে FDA 510(k)/De Novo, ইউরোপে EU MDR-এর অধীনে CE marking); গোপনীয়তা আইন (HIPAA, GDPR) পরিচয় মুছে ফেলা আর access control দাবি করে।</li></ul>`},
basics:[
{en:{t:'Data drift = a new road', s:`<p>A driver trained on dry city roads meets snow on a mountain. Same car, same driver, very different results. When a hospital buys a new scanner or changes the contrast protocol, the images change a little, and accuracy can drop silently. Monitoring compares today's inputs with the training data and raises an alarm.</p>`},
 bn:{t:'Data drift = নতুন রাস্তা', s:`<p>শুকনো শহুরে রাস্তায় শেখা ড্রাইভার পাহাড়ে বরফে পড়লেন। একই গাড়ি, একই ড্রাইভার, ফল অনেক আলাদা। হাসপাতাল নতুন স্ক্যানার কিনলে বা contrast প্রোটোকল বদলালে ছবি একটু বদলায়, আর accuracy নিঃশব্দে পড়ে যেতে পারে। Monitoring আজকের ইনপুটকে ট্রেনিং ডেটার সাথে তুলনা করে সতর্ক করে।</p>`}},
{en:{t:'ONNX = a universal plug', s:`<p>Your model was built in PyTorch, but the hospital server may run C++ or a different framework. ONNX is a standard file format for models, like a universal travel adapter: export once, run on ONNX Runtime, TensorRT, or other engines.</p>`},
 bn:{t:'ONNX = সার্বজনীন প্লাগ', s:`<p>মডেল বানিয়েছেন PyTorch-এ, কিন্তু হাসপাতালের সার্ভারে হয়তো C++ বা অন্য framework। ONNX হলো মডেলের একটা স্ট্যান্ডার্ড ফাইল ফরম্যাট — ভ্রমণের সার্বজনীন অ্যাডাপ্টারের মতো: একবার export, তারপর ONNX Runtime, TensorRT বা অন্য engine-এ চালান।</p>`}}
]},

{id:'code', anim:'code',
en:{t:'15 · Code every researcher must know', b:`
<p>First, step through a tiny segmentation network and watch the tensor's shape change. Then pick any tab: the code lines light up one by one while the animation beside them shows what that line does. Every block is complete and copyable. Learn them in this order: tensors → nn.Module → training loop → data and splits → MONAI 3D → pretrained weights → reproducibility → post-processing.</p>`},
bn:{t:'১৫ · প্রতিটা গবেষকের যে কোড জানতেই হবে', b:`
<p>প্রথমে একটা ছোট segmentation নেটওয়ার্ক ধাপে ধাপে চালান, tensor-এর shape কীভাবে বদলায় দেখুন। তারপর যেকোনো ট্যাব বাছুন: কোডের লাইন একে একে জ্বলে, আর পাশের অ্যানিমেশন দেখায় সেই লাইন কী করে। প্রতিটা ব্লক সম্পূর্ণ আর কপি করা যায়। এই ক্রমে শিখুন: tensor → nn.Module → training loop → ডেটা ও ভাগ → MONAI 3D → pretrained weight → reproducibility → post-processing।</p>`},
basics:[]},

{id:'work', anim:'',
en:{t:'16 · How researchers work', b:`
<p><b>Reading papers (three passes):</b> 1) title, abstract, figures, conclusion (10 min): what is the claim? 2) method and experiments: how was it tested, what are the baselines? 3) re-derive and question every step; try to reproduce one table. Keep notes: claim · evidence · weakness · idea.</p>
<p><b>Daily tools:</b> git (small commits, branches, pull requests), conda/venv with pinned versions, a GPU cluster (SLURM: <code>sbatch</code>, <code>squeue</code>), experiment tracking (Weights &amp; Biases, TensorBoard, MLflow), 3D Slicer or ITK-SNAP to look at every result with your own eyes.</p>
<p><b>Writing:</b> one claim per paper; the introduction says problem → gap → idea → evidence; every number in the text has a table behind it; figures readable in black and white. <b>Venues</b> in this field: MICCAI, IPMI, MIDL, ISBI (conferences); Medical Image Analysis, IEEE TMI (journals); NeurIPS, ICLR, CVPR, ICCV for broader ML.</p>
<p><b>Working with a professor:</b> a short weekly written update (done · results · blocked · next), ask questions with what you already tried, never hide a bad result, and finish small things fast.</p>`},
bn:{t:'১৬ · গবেষকরা কীভাবে কাজ করেন', b:`
<p><b>পেপার পড়া (তিন ধাপে):</b> ১) শিরোনাম, abstract, চিত্র, উপসংহার (১০ মিনিট): দাবিটা কী? ২) পদ্ধতি আর পরীক্ষা: কীভাবে যাচাই, baseline কারা? ৩) প্রতিটা ধাপ নিজে বের করুন ও প্রশ্ন করুন; একটা টেবিল পুনরুৎপাদনের চেষ্টা। নোট রাখুন: দাবি · প্রমাণ · দুর্বলতা · আইডিয়া।</p>
<p><b>রোজকার টুল:</b> git (ছোট commit, branch, pull request), নির্দিষ্ট version-সহ conda/venv, GPU cluster (SLURM: <code>sbatch</code>, <code>squeue</code>), experiment tracking (Weights &amp; Biases, TensorBoard, MLflow), প্রতিটা ফল নিজের চোখে দেখতে 3D Slicer বা ITK-SNAP।</p>
<p><b>লেখা:</b> প্রতি পেপারে একটা দাবি; ভূমিকায় সমস্যা → ফাঁক → আইডিয়া → প্রমাণ; লেখার প্রতিটা সংখ্যার পিছনে একটা টেবিল; সাদাকালোতেও পড়া যায় এমন চিত্র। এই ক্ষেত্রের <b>প্রকাশনা</b>: MICCAI, IPMI, MIDL, ISBI (কনফারেন্স); Medical Image Analysis, IEEE TMI (জার্নাল); বৃহত্তর ML-এ NeurIPS, ICLR, CVPR, ICCV।</p>
<p><b>প্রফেসরের সাথে কাজ:</b> সাপ্তাহিক ছোট লিখিত আপডেট (করা হয়েছে · ফল · আটকে আছে · পরের কাজ), কী চেষ্টা করেছেন সেটা বলে প্রশ্ন করুন, খারাপ ফল কখনো লুকাবেন না, ছোট কাজ দ্রুত শেষ করুন।</p>`},
basics:[]}
];

window.MODELS = [
{t:'seg',n:'U-Net',y:2015,en:'Encoder–decoder with skip connections; the base of almost all medical segmentation.',bn:'Skip connection-সহ encoder–decoder; প্রায় সব মেডিকেল segmentation-এর ভিত্তি।',s:'Radiology, microscopy'},
{t:'seg',n:'V-Net',y:2016,en:'3D U-Net-style network with Dice loss for volumes.',bn:'Volume-এর জন্য Dice loss-সহ 3D U-Net-ধাঁচের নেটওয়ার্ক।',s:'MRI, CT'},
{t:'seg',n:'UNet++',y:2018,en:'Nested dense skip paths + deep supervision; prunable. Zhou et al.',bn:'Nested dense skip পথ + deep supervision; prune করা যায়। জৌ ও সহকর্মী।',s:'CT, polyps, cells'},
{t:'seg',n:'Attention U-Net',y:2018,en:'Attention gates on skips focus on the target organ.',bn:'Skip-এ attention gate লক্ষ্য অঙ্গে মনোযোগ দেয়।',s:'Pancreas CT'},
{t:'seg',n:'SegResNet',y:2018,en:'Residual encoder–decoder; won BraTS 2018; light and strong.',bn:'Residual encoder–decoder; BraTS 2018 বিজয়ী; হালকা ও শক্তিশালী।',s:'Brain tumour MRI'},
{t:'seg',n:'nnU-Net',y:2021,en:'Self-configuring U-Net pipeline; the baseline every paper must beat.',bn:'নিজে নিজে কনফিগার করা U-Net pipeline; প্রতিটা পেপারকে যাকে হারাতে হয়।',s:'Everything 3D'},
{t:'seg',n:'UNETR / Swin UNETR',y:2022,en:'Transformer encoders (ViT / Swin) with a CNN decoder.',bn:'Transformer encoder (ViT / Swin) আর CNN decoder।',s:'CT, MRI'},
{t:'seg',n:'MedNeXt',y:2023,en:'ConvNeXt-style 3D CNN with large kernels; strong on benchmarks.',bn:'বড় kernel-সহ ConvNeXt-ধাঁচের 3D CNN; benchmark-এ শক্তিশালী।',s:'CT, MRI'},
{t:'found',n:'TotalSegmentator',y:2023,en:'nnU-Net trained on 100+ CT structures; ready to use.',bn:'১০০+ CT অঙ্গে ট্রেন করা nnU-Net; সরাসরি ব্যবহারযোগ্য।',s:'CT, MRI'},
{t:'found',n:'SAM / MedSAM',y:2023,en:'Promptable "segment anything" (Meta); MedSAM adapts it to medical images.',bn:'Prompt দিয়ে "যেকোনো কিছু segment" (Meta); MedSAM মেডিকেল ছবিতে মানানো।',s:'All modalities'},
{t:'found',n:'SuPreM',y:2024,en:'Supervised-pretrained 3D backbones on AbdomenAtlas 1.1. Zhou lab.',bn:'AbdomenAtlas 1.1-এ supervised-pretrained 3D backbone। জৌ-এর ল্যাব।',s:'Abdominal CT'},
{t:'found',n:'RETFound / UNI',y:2023,en:'Self-supervised foundation models for retina (RETFound) and pathology (UNI).',bn:'রেটিনা (RETFound) আর প্যাথলজির (UNI) self-supervised foundation model।',s:'Ophthalmology, pathology'},
{t:'cls',n:'ResNet',y:2016,en:'Residual connections make very deep CNNs trainable.',bn:'Residual connection খুব গভীর CNN ট্রেন করা সম্ভব করে।',s:'X-ray, dermatology'},
{t:'cls',n:'DenseNet',y:2017,en:'Each layer gets all earlier features; CheXNet used DenseNet-121.',bn:'প্রতিটা layer আগের সব feature পায়; CheXNet-এ DenseNet-121।',s:'Chest X-ray'},
{t:'cls',n:'SENet',y:2018,en:'Channel attention; ILSVRC 2017 winner; common in skin-lesion classifiers.',bn:'Channel attention; ILSVRC 2017 বিজয়ী; ত্বকের ক্ষতের classifier-এ প্রচলিত।',s:'Dermatology'},
{t:'cls',n:'EfficientNet / ConvNeXt',y:2019,en:'Scaled, modernized CNNs; strong accuracy per FLOP.',bn:'আধুনিক, মাপমতো CNN; কম খরচে বেশি accuracy।',s:'Photos, X-ray'},
{t:'cls',n:'ViT',y:2021,en:'Image split into patches + Transformer; needs large data or pretraining.',bn:'ছবিকে patch-এ ভাগ + Transformer; বড় ডেটা বা pretraining লাগে।',s:'Pathology, X-ray'},
{t:'cls',n:'CLAM (MIL)',y:2021,en:'Attention-based multiple-instance learning on gigapixel slides with slide-level labels.',bn:'Slide-স্তরের লেবেলে gigapixel slide-এ attention-ভিত্তিক multiple-instance learning।',s:'Pathology'},
{t:'det',n:'Faster / Mask R-CNN',y:2017,en:'Two-stage detection; Mask R-CNN adds instance masks.',bn:'দুই-ধাপের detection; Mask R-CNN instance মাস্ক যোগ করে।',s:'Nodules, cells'},
{t:'det',n:'RetinaNet',y:2017,en:'One-stage detector with focal loss for rare positives.',bn:'বিরল positive-এর জন্য focal loss-সহ এক-ধাপের detector।',s:'Lesion detection'},
{t:'det',n:'YOLO family',y:2016,en:'Real-time one-stage detection; popular in endoscopy and dental X-ray.',bn:'রিয়েল-টাইম এক-ধাপের detection; এন্ডোস্কোপি আর দাঁতের X-ray-তে জনপ্রিয়।',s:'Endoscopy, dental'},
{t:'det',n:'nnDetection',y:2021,en:'Self-configuring 3D detection, the nnU-Net idea for detection.',bn:'নিজে কনফিগার হওয়া 3D detection — detection-এ nnU-Net-এর আইডিয়া।',s:'CT nodules'},
{t:'reg',n:'VoxelMorph',y:2019,en:'Learns a deformation field to align two scans in one forward pass.',bn:'এক forward pass-এ দুটো স্ক্যান মেলাতে deformation field শেখে।',s:'Brain MRI'},
{t:'reg',n:'TransMorph',y:2022,en:'Transformer-based deformable registration.',bn:'Transformer-ভিত্তিক deformable registration।',s:'MRI, CT'},
{t:'gen',n:'GAN / CycleGAN',y:2017,en:'Generator vs discriminator; CycleGAN translates MRI↔CT without pairs.',bn:'Generator বনাম discriminator; CycleGAN জোড়া ছাড়াই MRI↔CT অনুবাদ করে।',s:'Synthesis, denoising'},
{t:'gen',n:'Diffusion (DDPM, LDM)',y:2020,en:'Learn to remove noise step by step; high-quality synthesis.',bn:'ধাপে ধাপে noise সরাতে শেখে; উঁচু মানের ছবি তৈরি।',s:'Synthesis, reconstruction'},
{t:'gen',n:'DiffTumor',y:2024,en:'Diffusion-made tumours to train detectors with fewer real labels. Zhou lab.',bn:'কম আসল লেবেলে detector ট্রেন করতে diffusion-তৈরি টিউমার। জৌ-এর ল্যাব।',s:'Liver, pancreas, kidney CT'},
{t:'vl',n:'CLIP',y:2021,en:'Aligns images and text in one space; enables zero-shot use.',bn:'ছবি আর লেখাকে এক জায়গায় মেলায়; zero-shot সম্ভব করে।',s:'General'},
{t:'vl',n:'CLIP-Driven Universal Model',y:2023,en:'Text embeddings of organ names guide one segmentation model. Zhou lab.',bn:'অঙ্গের নামের text embedding একটা segmentation মডেলকে চালায়। জৌ-এর ল্যাব।',s:'Abdominal CT'},
{t:'vl',n:'LLaVA-Med / Med-PaLM M',y:2023,en:'Large multimodal models that answer questions about medical images.',bn:'মেডিকেল ছবি নিয়ে প্রশ্নের উত্তর দেওয়া বড় multimodal মডেল।',s:'Radiology, pathology'},
{t:'vl',n:'RadGPT / R-Super',y:2025,en:'Build 3D image–report datasets; learn segmentation from radiology reports. Zhou lab.',bn:'3D ছবি–রিপোর্ট ডেটাসেট তৈরি; রেডিওলজি রিপোর্ট থেকে segmentation শেখা। জৌ-এর ল্যাব।',s:'CT tumours'},
{t:'ssl',n:'Models Genesis',y:2019,en:'Restore corrupted 3D CT to learn features without labels. Zhou et al.',bn:'লেবেল ছাড়া feature শিখতে নষ্ট 3D CT ঠিক করা। জৌ ও সহকর্মী।',s:'CT, MRI'},
{t:'ssl',n:'SimCLR / DINO',y:2020,en:'Contrastive and self-distillation learning from two views of one image.',bn:'এক ছবির দুই দৃশ্য থেকে contrastive ও self-distillation শেখা।',s:'Pathology, X-ray'},
{t:'ssl',n:'MAE',y:2022,en:'Hide 75% of patches, reconstruct them; scalable ViT pretraining.',bn:'৭৫% patch লুকিয়ে আবার বানানো; বড় পরিসরের ViT pretraining।',s:'Many modalities'}
];

window.CODE = [
{n:'Tensors & shapes', c:`import torch

x = torch.randn(2, 1, 96, 96, 96)        # B, C, D, H, W  (2 CT patches)
print(x.shape, x.dtype)                   # torch.Size([2, 1, 96, 96, 96]) float32

device = "cuda" if torch.cuda.is_available() else "cpu"
x = x.to(device)

y = x.squeeze(1)          # drop channel dim  -> (2, 96, 96, 96)
y = y.unsqueeze(1)        # add it back       -> (2, 1, 96, 96, 96)
z = x.permute(0, 1, 4, 3, 2)   # reorder axes (careful with NIfTI orientation!)
m = x.mean(dim=(2, 3, 4))      # one number per sample & channel -> (2, 1)

# autograd: every op is recorded so .backward() can compute gradients
w = torch.randn(3, requires_grad=True)
loss = (w ** 2).sum()
loss.backward()
print(w.grad)             # = 2 * w`},
{n:'nn.Module', c:`import torch.nn as nn

class ConvBlock(nn.Module):
    def __init__(self, cin, cout):
        super().__init__()                      # registers sub-modules & parameters
        self.net = nn.Sequential(
            nn.Conv3d(cin, cout, 3, padding=1), nn.InstanceNorm3d(cout), nn.LeakyReLU(inplace=True),
            nn.Conv3d(cout, cout, 3, padding=1), nn.InstanceNorm3d(cout), nn.LeakyReLU(inplace=True))
    def forward(self, x):                       # called by model(x)
        return self.net(x)

class TinyUNet3D(nn.Module):
    def __init__(self, in_ch=1, n_cls=2, f=(16, 32, 64)):
        super().__init__()
        self.e1, self.e2, self.b = ConvBlock(in_ch, f[0]), ConvBlock(f[0], f[1]), ConvBlock(f[1], f[2])
        self.pool = nn.MaxPool3d(2)
        self.u2 = nn.ConvTranspose3d(f[2], f[1], 2, stride=2); self.d2 = ConvBlock(f[1] * 2, f[1])
        self.u1 = nn.ConvTranspose3d(f[1], f[0], 2, stride=2); self.d1 = ConvBlock(f[0] * 2, f[0])
        self.head = nn.Conv3d(f[0], n_cls, 1)
    def forward(self, x):
        s1 = self.e1(x); s2 = self.e2(self.pool(s1)); b = self.b(self.pool(s2))
        x = self.d2(torch.cat([self.u2(b), s2], 1))     # skip connection
        x = self.d1(torch.cat([self.u1(x), s1], 1))
        return self.head(x)                             # logits, not probabilities

model = TinyUNet3D()
print(sum(p.numel() for p in model.parameters() if p.requires_grad), "parameters")`},
{n:'Training loop', c:`import torch
from monai.losses import DiceCELoss

model = TinyUNet3D().cuda()
loss_fn = DiceCELoss(to_onehot_y=True, softmax=True)
opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=1e-5)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=300)
scaler = torch.cuda.amp.GradScaler()                 # mixed precision
best = -1

for epoch in range(300):
    model.train()
    for batch in train_loader:
        x, y = batch["image"].cuda(), batch["label"].cuda()
        opt.zero_grad(set_to_none=True)
        with torch.autocast("cuda", dtype=torch.float16):
            loss = loss_fn(model(x), y)              # forward + loss
        scaler.scale(loss).backward()                # backward
        scaler.step(opt); scaler.update()            # update
    sched.step()

    if epoch % 5 == 0:
        dsc = validate(model, val_loader)            # sliding-window Dice, see MONAI tab
        if dsc > best:
            best = dsc
            torch.save({"model": model.state_dict(), "epoch": epoch, "dsc": dsc}, "best.pt")
        print(f"epoch {epoch}  loss {loss.item():.4f}  val DSC {dsc:.4f}")`},
{n:'Data & patient split', c:`import numpy as np
from sklearn.model_selection import GroupShuffleSplit
from monai.data import Dataset, DataLoader
from monai import transforms as T

records = [{"image": f"{c}/ct.nii.gz", "label": f"{c}/label.nii.gz", "patient": pid}
           for c, pid in cases]                      # one dict per scan

groups = np.array([r["patient"] for r in records])
tr, va = next(GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=0)
              .split(records, groups=groups))
assert set(groups[tr]).isdisjoint(groups[va])         # no patient on both sides

train_tf = T.Compose([
    T.LoadImaged(["image", "label"]), T.EnsureChannelFirstd(["image", "label"]),
    T.Orientationd(["image", "label"], axcodes="RAS"),
    T.Spacingd(["image", "label"], pixdim=(1.5, 1.5, 2.0), mode=("bilinear", "nearest")),
    T.ScaleIntensityRanged("image", a_min=-175, a_max=250, b_min=0, b_max=1, clip=True),
    T.RandCropByPosNegLabeld(["image", "label"], "label", spatial_size=(96, 96, 96), num_samples=2),
    T.RandFlipd(["image", "label"], prob=0.5, spatial_axis=0),
    T.RandScaleIntensityd("image", factors=0.1, prob=0.5)])

train_loader = DataLoader(Dataset([records[i] for i in tr], train_tf),
                          batch_size=1, shuffle=True, num_workers=4)`},
{n:'MONAI 3D models', c:`import torch
from monai.networks.nets import UNet, SegResNet, SwinUNETR
from monai.inferers import sliding_window_inference
from monai.metrics import DiceMetric
from monai.networks.utils import one_hot

unet = UNet(spatial_dims=3, in_channels=1, out_channels=25,
            channels=(32, 64, 128, 256, 512), strides=(2, 2, 2, 2), num_res_units=2)
segresnet = SegResNet(spatial_dims=3, in_channels=1, out_channels=25, init_filters=16)
swin = SwinUNETR(in_channels=1, out_channels=25, feature_size=48)  # argument names vary by MONAI version

dice = DiceMetric(include_background=False, reduction="mean_batch")   # one score per class

@torch.no_grad()
def validate(model, loader):
    model.eval(); dice.reset()
    for b in loader:
        x, y = b["image"].cuda(), b["label"].cuda()
        logits = sliding_window_inference(x, roi_size=(96, 96, 96), sw_batch_size=4,
                                          predictor=model, overlap=0.5)
        pred = torch.argmax(logits, 1, keepdim=True)
        dice(y_pred=one_hot(pred, 25), y=one_hot(y, 25))
    return dice.aggregate().mean().item()`},
{n:'Pretrained weights', c:`import torch

ckpt = torch.load("pretrained_weights/supervised_suprem_unet_2100.pth", map_location="cpu")
state = ckpt.get("net", ckpt.get("state_dict", ckpt))          # key names differ per repo

# strip prefixes like "module." (DataParallel) or "backbone."
state = {k.replace("module.", "").replace("backbone.", ""): v for k, v in state.items()}

model_dict = model.state_dict()
matched = {k: v for k, v in state.items() if k in model_dict and v.shape == model_dict[k].shape}
model.load_state_dict(matched, strict=False)
print(f"loaded {len(matched)}/{len(model_dict)} tensors")      # always check this number!

# option A: freeze the encoder for the first epochs
for name, p in model.named_parameters():
    if name.startswith("encoder"):
        p.requires_grad = False
# option B: full fine-tune with a lower lr for the encoder
opt = torch.optim.AdamW([
    {"params": [p for n, p in model.named_parameters() if n.startswith("encoder")], "lr": 1e-5},
    {"params": [p for n, p in model.named_parameters() if not n.startswith("encoder")], "lr": 1e-4}])`},
{n:'Reproducibility', c:`import os, random, json, numpy as np, torch

def seed_everything(seed=0):
    random.seed(seed); np.random.seed(seed); torch.manual_seed(seed); torch.cuda.manual_seed_all(seed)
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.benchmark = False       # slower but repeatable
    os.environ["PYTHONHASHSEED"] = str(seed)

seed_everything(0)

# save everything needed to reproduce a run
run = {"seed": 0, "split_file": "splits/fold0.json", "lr": 3e-4, "epochs": 300,
       "torch": torch.__version__, "git_commit": os.popen("git rev-parse HEAD").read().strip()}
json.dump(run, open("runs/exp001/config.json", "w"), indent=2)

# 95% bootstrap confidence interval of per-case Dice
def bootstrap_ci(scores, n=1000, seed=0):
    rng = np.random.default_rng(seed); s = np.asarray(scores)
    means = [rng.choice(s, len(s), replace=True).mean() for _ in range(n)]
    return np.percentile(means, [2.5, 97.5])`},
{n:'Post-processing (ShapeKit-style)', c:`import nibabel as nib, numpy as np
from scipy import ndimage

img = nib.load("case_001/segmentations/vertebrae_L3.nii.gz")
mask = np.asarray(img.dataobj) > 0

# 1) connected components with 26-connectivity
lab, n = ndimage.label(mask, structure=np.ones((3, 3, 3)))
sizes = ndimage.sum(mask, lab, index=range(1, n + 1))

# 2) keep the largest island, drop small detached blobs
keep = 1 + int(np.argmax(sizes))
clean = lab == keep

# 3) world-space centroid (never assume voxel axis 2 is head->feet)
c_vox = ndimage.center_of_mass(clean)
c_world = img.affine @ np.r_[c_vox, 1]
print("z (mm):", c_world[2])

# 4) save with the ORIGINAL affine and header
nib.save(nib.Nifti1Image(clean.astype(np.uint8), img.affine, img.header),
         "out/vertebrae_L3.nii.gz")`}
];
