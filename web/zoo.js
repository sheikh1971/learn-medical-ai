// Model Zoo: every model family animated step by step. Generic box/arrow engine + custom drawings.
(function(){
const R=n=>{let s=n;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
const nd=(x,y,l,s,w,h)=>[x,y,w||112,h||48,l,s||''];
const T=(x,y,t,c,fs,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}" font-size="${fs||12}"${c?` class="${c}"`:''}>${t}</text>`;
const cell=(x,y,w,h,cls,extra)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="${cls}"${extra||''}/>`;

window.Z=[
/* ---------- BASIC ---------- */
{id:'mlp',g:'Basic',n:'Perceptron / MLP',
en:'The simplest network: each neuron computes a weighted sum of its inputs plus a bias, then a non-linearity. Stack layers and you get a multi-layer perceptron (MLP). Every bigger model still has MLPs inside (e.g. the FC layers of SE, the MLP in each Transformer block).',
bn:'সবচেয়ে সরল নেটওয়ার্ক: প্রতিটা neuron ইনপুটের weighted যোগফল + bias নিয়ে একটা non-linearity দেয়। কয়েকটা layer স্তূপ করলে MLP। বড় সব মডেলের ভিতরেও MLP থাকে (যেমন SE-র FC layer, Transformer-এর MLP)।',
nodes:{},edges:[],
steps:[{en:'Inputs: three numbers, for example three features of a patient.',bn:'ইনপুট: তিনটা সংখ্যা, যেমন একজন রোগীর তিনটা বৈশিষ্ট্য।'},
{en:'Hidden layer: each neuron computes z = w·x + b, then ReLU(z) = max(0, z).',bn:'Hidden layer: প্রতিটা neuron z = w·x + b হিসাব করে, তারপর ReLU(z) = max(0, z)।'},
{en:'Output layer: two scores, turned into probabilities by softmax.',bn:'Output layer: দুটো স্কোর, softmax দিয়ে সম্ভাবনায় রূপান্তর।'},
{en:'Backward: the error flows back through the same lines; each weight moves a little to reduce the loss.',bn:'Backward: ভুল একই লাইন ধরে পিছনে যায়; প্রতিটা weight loss কমাতে একটু বদলায়।'}],
x:s=>{const L=[3,4,2],X=[140,320,500];let h='';const Y=(l,i)=>160+(i-(L[l]-1)/2)*62;
for(let l=0;l<2;l++)for(let i=0;i<L[l];i++)for(let j=0;j<L[l+1];j++){const on=(s===l+1)||s===3;h+=`<line x1="${X[l]}" y1="${Y(l,i)}" x2="${X[l+1]}" y2="${Y(l+1,j)}" class="lnk${on?' on':''}"${s===3?' stroke-dasharray="5 4"':''}/>`}
L.forEach((n,l)=>{for(let i=0;i<n;i++)h+=`<circle cx="${X[l]}" cy="${Y(l,i)}" r="18" class="${l===Math.min(s,2)?'nd cur':l<s?'nd done':'nd'}"/>`;h+=T(X[l],300,['input','hidden','output'][l],'mu')});return h},
c:`import torch.nn as nn
mlp = nn.Sequential(
    nn.Linear(3, 4), nn.ReLU(),     # hidden layer: 4 neurons
    nn.Linear(4, 2))                # output: 2 class scores (logits)
probs = mlp(torch.randn(8, 3)).softmax(dim=1)   # batch of 8 samples`},

{id:'cnn',g:'Basic',n:'CNN classifier',
en:'A convolutional classifier: conv layers find local patterns, pooling shrinks the map, then the features are flattened and an MLP head outputs class probabilities. Many skin-disease models are this, plus attention blocks such as SE.',
bn:'Convolutional classifier: conv layer স্থানীয় প্যাটার্ন খোঁজে, pooling ম্যাপ ছোট করে, তারপর feature সমান করে MLP head class-এর সম্ভাবনা দেয়। অনেক ত্বকরোগের মডেল এটাই, সাথে SE-র মতো attention block।',
nodes:{i:nd(70,160,'Image','3×224×224',100),c:nd(190,160,'Conv + ReLU','64 maps',104),p:nd(310,160,'Max-pool','size ÷ 2',100),g:nd(430,160,'Global pool','64 numbers',104),f:nd(560,160,'FC + softmax','p(class)',104)},
edges:[['i','c'],['c','p'],['p','g'],['g','f']],
steps:[{on:['i'],en:'A photo or slice enters as a tensor.',bn:'ছবি বা স্লাইস tensor হিসেবে ঢোকে।'},{on:['c'],en:'Convolutions + ReLU make feature maps (edges, colours, textures). Real models repeat conv blocks many times.',bn:'Convolution + ReLU feature map বানায় (কিনারা, রং, টেক্সচার)। আসল মডেলে conv block বহুবার থাকে।'},{on:['p'],en:'Pooling halves the size and keeps the strongest signals.',bn:'Pooling সাইজ অর্ধেক করে, শক্তিশালী সংকেত রাখে।'},{on:['g'],en:'Global average pooling turns each map into one number: a feature vector.',bn:'Global average pooling প্রতিটা ম্যাপকে একটা সংখ্যায় আনে: feature vector।'},{on:['f'],en:'A fully connected layer + softmax gives one probability per class; cross-entropy is the loss.',bn:'Fully connected layer + softmax প্রতি class-এ একটা সম্ভাবনা দেয়; loss হলো cross-entropy।'}],
c:`import torch.nn as nn
cnn = nn.Sequential(
    nn.Conv2d(3, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.AdaptiveAvgPool2d(1), nn.Flatten(),
    nn.Linear(64, 24))               # 24 skin classes
loss = nn.CrossEntropyLoss()(cnn(x), y)`},

/* ---------- CNN FAMILY ---------- */
{id:'resnet',g:'CNN family',n:'ResNet (residual block)',
en:'ResNet adds the input back to the output of a few layers: y = F(x) + x. The layers only learn the "correction" F(x). The shortcut gives gradients a highway, so networks with 50–150 layers train well. Most encoders (and nnU-Net\'s residual variant) use this idea.',
bn:'ResNet কয়েকটা layer-এর output-এ ইনপুটটা আবার যোগ করে: y = F(x) + x। Layer শুধু "সংশোধন" F(x) শেখে। শর্টকাট gradient-এর জন্য হাইওয়ে, তাই ৫০–১৫০ layer-এর নেটওয়ার্কও ভালো ট্রেন হয়। বেশিরভাগ encoder এই আইডিয়া ব্যবহার করে।',
nodes:{x:nd(70,170,'Input x','',90),a:nd(230,110,'Conv-BN-ReLU','',120),b:nd(400,110,'Conv-BN','F(x)',110),s:nd(530,170,'⊕ add','F(x) + x',90),o:nd(600,270,'ReLU','y',70,40)},
edges:[['x','a'],['a','b'],['b','s'],['s','o']],
steps:[{on:['x'],en:'Input feature map x.',bn:'ইনপুট feature map x।'},{on:['a','b'],en:'The main path learns F(x), a small correction.',bn:'মূল পথ F(x) শেখে, একটা ছোট সংশোধন।'},{on:['s'],sk:1,en:'The shortcut carries x unchanged around the layers (dashed).',bn:'শর্টকাট x-কে না বদলে layer-গুলোর পাশ দিয়ে নিয়ে যায় (ড্যাশ)।'},{on:['o'],sk:1,en:'Add and activate: y = ReLU(F(x) + x). If the layers are not useful, F(x) → 0 and the block simply passes x on.',bn:'যোগ ও activate: y = ReLU(F(x) + x)। Layer কাজে না লাগলে F(x) → 0, block শুধু x পার করে দেয়।'}],
x:s=>`<path d="M115 190 V250 H530 V194" fill="none" class="lnk${s>=2?' on':''}" stroke-dasharray="6 4"/>`+T(320,268,'identity shortcut','mu'),
c:`import torch.nn as nn, torchvision
model = torchvision.models.resnet50(weights="IMAGENET1K_V2")   # pretrained on ImageNet
model.fc = nn.Linear(model.fc.in_features, 24)                # new head for 24 classes
# a residual block by hand:
class Res(nn.Module):
    def __init__(s, c):
        super().__init__(); s.f = nn.Sequential(nn.Conv2d(c,c,3,padding=1), nn.BatchNorm2d(c), nn.ReLU(),
                                                nn.Conv2d(c,c,3,padding=1), nn.BatchNorm2d(c))
    def forward(s, x): return torch.relu(s.f(x) + x)`},

{id:'dense',g:'CNN family',n:'DenseNet (dense block)',
en:'In a dense block every layer receives the concatenated outputs of all earlier layers. Features are reused, so each layer can be thin (growth rate k). UNet++\'s nested skip paths borrow exactly this dense pattern.',
bn:'Dense block-এ প্রতিটা layer আগের সব layer-এর output জোড়া লাগিয়ে পায়। Feature বারবার ব্যবহার হয়, তাই প্রতিটা layer পাতলা হতে পারে (growth rate k)। UNet++-এর nested skip পথ ঠিক এই dense প্যাটার্ন নিয়েছে।',
nodes:{},edges:[],
steps:[{en:'Layer 0: the input features.',bn:'Layer 0: ইনপুট feature।'},{en:'Layer 1 gets layer 0.',bn:'Layer 1 পায় layer 0।'},{en:'Layer 2 gets layers 0 and 1, concatenated.',bn:'Layer 2 পায় layer 0 আর 1, জোড়া লাগানো।'},{en:'Layer 3 gets 0, 1 and 2. Channels grow by k each layer: 64 → 64+k → 64+2k…',bn:'Layer 3 পায় 0, 1, 2। প্রতি layer-এ channel k করে বাড়ে: 64 → 64+k → 64+2k…'},{en:'Layer 4 gets everything before it. A transition layer (1×1 conv + pool) then shrinks it.',bn:'Layer 4 আগের সবকিছু পায়। তারপর transition layer (1×1 conv + pool) ছোট করে।'}],
x:s=>{let h='';const X=k=>80+k*120;for(let b=1;b<=Math.min(s,4);b++)for(let a=0;a<b;a++){const mid=(X(a)+X(b))/2,ht=40+(b-a)*28;h+=`<path d="M${X(a)} 140 Q ${mid} ${140-ht} ${X(b)} 140" fill="none" class="lnk${b===s?' on':''}"/>`}
for(let k=0;k<5;k++)h+=`<rect x="${X(k)-40}" y="140" width="80" height="60" rx="10" class="${k===s?'cur':k<s?'done2':'box'}"/>`+T(X(k),175,'Layer '+k,'',13);
h+=T(320,250,'every arc = a concatenation','mu');return h},
c:`import torch.nn as nn, torchvision
model = torchvision.models.densenet121(weights="IMAGENET1K_V1")   # CheXNet used DenseNet-121
model.classifier = nn.Linear(model.classifier.in_features, 14)     # e.g. 14 chest findings
loss = nn.BCEWithLogitsLoss()(model(x), y)                         # multi-label`},

{id:'attgate',g:'CNN family',n:'Attention U-Net (attention gate)',
en:'Attention U-Net puts a gate on each skip connection. The decoder\'s coarse "where is the organ" signal decides which parts of the encoder features to pass. Irrelevant background is suppressed before fusion. Designed for small organs such as the pancreas.',
bn:'Attention U-Net প্রতিটা skip connection-এ একটা gate বসায়। Decoder-এর মোটা দাগের "অঙ্গ কোথায়" সংকেত ঠিক করে encoder feature-এর কোন অংশ পার হবে। Fusion-এর আগেই অপ্রাসঙ্গিক background চাপা পড়ে। প্যানক্রিয়াসের মতো ছোট অঙ্গের জন্য বানানো।',
nodes:{x:nd(90,90,'Skip feature x','from encoder',128),g:nd(90,240,'Gating signal g','from decoder',128),a:nd(280,165,'Wx·x + Wg·g','add',118),s:nd(440,165,'ReLU → 1×1 → σ','α in [0, 1]',128),m:nd(580,90,'x · α','focused skip',90)},
edges:[['x','a'],['g','a'],['a','s'],['s','m'],['x','m']],
steps:[{on:['x','g'],en:'Two inputs: fine encoder features x and the coarse decoder signal g.',bn:'দুটো ইনপুট: সূক্ষ্ম encoder feature x আর মোটা decoder সংকেত g।'},{on:['a'],en:'Both are projected by 1×1 convs and added.',bn:'দুটোই 1×1 conv দিয়ে রূপান্তর করে যোগ।'},{on:['s'],en:'ReLU, another 1×1 conv and a sigmoid give an attention map α between 0 and 1 for every voxel.',bn:'ReLU, আরেকটা 1×1 conv আর sigmoid প্রতিটা voxel-এ 0–1 attention map α দেয়।'},{on:['m'],en:'x is multiplied by α: the organ region passes, background fades. Then it joins the decoder as usual.',bn:'x-কে α দিয়ে গুণ: অঙ্গের জায়গা পার হয়, background ফিকে। তারপর সাধারণভাবে decoder-এ যোগ।'}],
c:`from monai.networks.nets import AttentionUnet
model = AttentionUnet(spatial_dims=3, in_channels=1, out_channels=2,
                      channels=(16, 32, 64, 128, 256), strides=(2, 2, 2, 2))
logits = model(torch.randn(1, 1, 96, 96, 96))     # -> (1, 2, 96, 96, 96)`},

{id:'nnunet',g:'CNN family',n:'nnU-Net (self-configuring)',
en:'nnU-Net is not a new architecture but a recipe that configures a U-Net for any dataset automatically: it reads a dataset "fingerprint", applies fixed rules (spacing, patch size, depth, batch size), trains several configurations with 5-fold cross-validation and picks or ensembles the best. It won or placed top in many challenges and is the baseline every segmentation paper must report.',
bn:'nnU-Net নতুন আর্কিটেকচার না, বরং একটা রেসিপি যা যেকোনো ডেটাসেটের জন্য U-Net নিজে কনফিগার করে: ডেটাসেটের "fingerprint" পড়ে, নির্দিষ্ট নিয়মে (spacing, patch size, গভীরতা, batch size) ঠিক করে, কয়েকটা কনফিগারেশন 5-fold cross-validation-এ ট্রেন করে সেরাটা বা ensemble বাছে। বহু চ্যালেঞ্জে জিতেছে; প্রতিটা segmentation পেপারে এটা baseline হিসেবে লাগে।',
nodes:{d:nd(80,55,'Dataset','CT + labels',110),f:nd(250,55,'Fingerprint','spacing, size, HU',124),r:nd(430,55,'Fixed rules','patch, depth, batch',124),a:nd(110,165,'2d','',90),b:nd(280,165,'3d_fullres','',104),c:nd(460,165,'3d_lowres → cascade','',150),v:nd(130,275,'5-fold CV','per config',116),e:nd(320,275,'Best / ensemble','',130),p:nd(510,275,'Post-processing','largest component?',140)},
edges:[['d','f'],['f','r'],['r','a'],['r','b'],['r','c'],['a','v'],['b','v'],['c','v'],['v','e'],['e','p']],
steps:[{on:['d'],en:'Put data in the nnU-Net raw format (imagesTr, labelsTr, dataset.json).',bn:'ডেটা nnU-Net raw ফরম্যাটে রাখুন (imagesTr, labelsTr, dataset.json)।'},{on:['f'],en:'It measures a fingerprint: voxel spacings, image sizes, intensity statistics.',bn:'Fingerprint মাপে: voxel spacing, ছবির আকার, intensity-র পরিসংখ্যান।'},{on:['r'],en:'Fixed rules turn the fingerprint into a plan: target spacing, patch size, network depth, batch size that fit the GPU.',bn:'নির্দিষ্ট নিয়ম fingerprint থেকে plan বানায়: target spacing, patch size, গভীরতা, GPU-তে ধরে এমন batch size।'},{on:['a','b','c'],en:'Up to three configurations are planned: 2d, 3d_fullres, and 3d_lowres + cascade for very large images.',bn:'সর্বোচ্চ তিনটা কনফিগারেশন: 2d, 3d_fullres, আর খুব বড় ছবির জন্য 3d_lowres + cascade।'},{on:['v'],en:'Each is trained with 5-fold cross-validation (1000 epochs by default, SGD, poly lr, Dice+CE, deep supervision).',bn:'প্রতিটা 5-fold cross-validation-এ ট্রেন (ডিফল্ট ১০০০ epoch, SGD, poly lr, Dice+CE, deep supervision)।'},{on:['e','p'],en:'The best configuration or an ensemble is chosen on CV, and an optional post-processing step is kept only if it helps.',bn:'CV দেখে সেরা কনফিগারেশন বা ensemble বাছা হয়; ঐচ্ছিক post-processing কেবল উপকার করলেই রাখা হয়।'}],
c:`# shell (nnU-Net v2). Set nnUNet_raw, nnUNet_preprocessed, nnUNet_results env vars first.
nnUNetv2_plan_and_preprocess -d 1 --verify_dataset_integrity
nnUNetv2_train 1 3d_fullres 0        # repeat for folds 0..4
nnUNetv2_find_best_configuration 1 -c 2d 3d_fullres
nnUNetv2_predict -i imagesTs -o preds -d 1 -c 3d_fullres -f 0 1 2 3 4`},

/* ---------- TRANSFORMERS ---------- */
{id:'attn',g:'Transformers',n:'Self-attention',
en:'The heart of every Transformer. Each token makes a Query, a Key and a Value. A token\'s output is a weighted average of all Values, where the weights come from how well its Query matches every Key: softmax(QKᵀ/√d)·V. Every token can look at every other token, near or far.',
bn:'প্রতিটা Transformer-এর হৃদয়। প্রতিটা token একটা Query, Key আর Value বানায়। Token-এর output হলো সব Value-র weighted গড়, weight আসে তার Query সব Key-র সাথে কতটা মেলে তা থেকে: softmax(QKᵀ/√d)·V। প্রতিটা token কাছে-দূরে সবাইকে দেখতে পারে।',
nodes:{},edges:[],
steps:[{en:'Four tokens (words, or image patches).',bn:'চারটা token (শব্দ, বা ছবির patch)।'},{en:'Each token is multiplied by three learned matrices to get Q, K and V.',bn:'প্রতিটা token-কে তিনটা শেখা matrix দিয়ে গুণ করে Q, K, V।'},{en:'Scores: every Query is compared with every Key (dot product ÷ √d). A 4×4 table.',bn:'স্কোর: প্রতিটা Query প্রতিটা Key-র সাথে তুলনা (dot product ÷ √d)। ৪×৪ টেবিল।'},{en:'Softmax per row turns scores into weights that sum to 1. Token 2 attends mostly to token 4 here.',bn:'প্রতি সারিতে softmax স্কোরকে weight বানায়, যোগফল 1। এখানে token 2 মূলত token 4-কে দেখে।'},{en:'Output = weights × V. Cost grows with tokens²: why 3D Transformers need windows (Swin) or patches.',bn:'Output = weight × V। খরচ token²-এ বাড়ে: তাই 3D Transformer-এ window (Swin) বা patch লাগে।'}],
x:s=>{const W=[[.6,.2,.1,.1],[.05,.15,.1,.7],[.2,.5,.2,.1],[.1,.1,.2,.6]];let h='';const tk=['liver','is','very','enlarged'];
tk.forEach((t,k)=>{h+=`<rect x="30" y="${50+k*55}" width="90" height="40" rx="8" class="${s===0?'cur':'done2'}"/>`+T(75,75+k*55,t,'',13)});
if(s>=1)['Q','K','V'].forEach((q,j)=>{for(let k=0;k<4;k++)h+=`<rect x="${150+j*44}" y="${56+k*55}" width="36" height="28" rx="5" class="${s===1?'cur':'box'}"/>`+T(168+j*44,75+k*55,q+(k+1),'',11)});
if(s>=2)for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=s>=3?W[a][b]:.5;h+=`<rect x="${310+b*48}" y="${50+a*55}" width="44" height="44" rx="5" fill="rgba(224,17,95,${s>=3?v:.15})" class="sw"/>`+(s>=3?T(332+b*48,77+a*55,v.toFixed(2),'',11):'')}
if(s>=2)h+=T(406,34,'Q·Kᵀ / √d'+(s>=3?' → softmax':''),'mu');
if(s>=4)for(let k=0;k<4;k++)h+=`<rect x="530" y="${50+k*55}" width="80" height="40" rx="8" class="cur"/>`+T(570,75+k*55,'out '+(k+1),'',12);
return h},
c:`import torch, torch.nn as nn
attn = nn.MultiheadAttention(embed_dim=64, num_heads=4, batch_first=True)
x = torch.randn(2, 196, 64)            # batch, tokens, features
out, weights = attn(x, x, x)           # self-attention: Q = K = V source
# by hand: w = softmax(Q @ K.transpose(-1, -2) / d**0.5, dim=-1); out = w @ V`},

{id:'vit',g:'Transformers',n:'Vision Transformer (ViT)',
en:'ViT cuts an image into 16×16 patches, turns each into a vector, adds a position code and a special [CLS] token, and runs a stack of Transformer blocks (self-attention + MLP). The [CLS] output is classified. Strong with lots of data or good pretraining (MAE, DINO); weaker than CNNs on small datasets.',
bn:'ViT ছবিকে 16×16 patch-এ কাটে, প্রতিটাকে vector বানায়, অবস্থানের কোড আর একটা বিশেষ [CLS] token যোগ করে, তারপর অনেকগুলো Transformer block (self-attention + MLP) চালায়। [CLS]-এর output দিয়ে শ্রেণিবিভাগ। অনেক ডেটা বা ভালো pretraining (MAE, DINO) থাকলে শক্তিশালী; ছোট ডেটায় CNN-এর চেয়ে দুর্বল।',
nodes:{i:nd(65,165,'Image','224×224',96),p:nd(185,165,'16×16 patches','196 tokens',112),e:nd(315,165,'Embed + position','+ [CLS] token',124),t:nd(455,165,'Transformer × 12','attention + MLP',130),h:nd(585,165,'[CLS] → head','class',96)},
edges:[['i','p'],['p','e'],['e','t'],['t','h']],
steps:[{on:['i'],en:'Input image, 224×224 pixels.',bn:'ইনপুট ছবি, 224×224 পিক্সেল।'},{on:['p'],en:'Cut into a 14×14 grid of 16×16 patches: 196 "words".',bn:'16×16 patch-এর 14×14 গ্রিডে কাটা: ১৯৬টা "শব্দ"।'},{on:['e'],en:'Each patch is flattened and linearly projected; a learned position embedding says where it was; [CLS] is prepended.',bn:'প্রতিটা patch সমান করে linear projection; শেখা position embedding জানায় কোথায় ছিল; শুরুতে [CLS]।'},{on:['t'],en:'12 Transformer blocks: every patch attends to every other patch from the first layer, so context is global.',bn:'১২টা Transformer block: প্রথম layer থেকেই প্রতিটা patch বাকি সবাইকে দেখে, তাই প্রসঙ্গ বিশ্বব্যাপী।'},{on:['h'],en:'The [CLS] token\'s final vector goes to a small head for the class. For segmentation, UNETR feeds the token maps to a CNN decoder.',bn:'[CLS]-এর শেষ vector ছোট head-এ class দেয়। Segmentation-এ UNETR token map-গুলো CNN decoder-এ দেয়।'}],
x:s=>{if(s!==1)return'';let h='';for(let a=0;a<4;a++)for(let b=0;b<4;b++)h+=`<rect x="${21+b*22}" y="${206+a*22}" width="20" height="20" class="cur"/>`;return h+T(65,310,'patch grid','mu')},
c:`import timm
model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=24)
logits = model(torch.randn(8, 3, 224, 224))
# 3D segmentation with a ViT encoder:
from monai.networks.nets import UNETR
unetr = UNETR(in_channels=1, out_channels=14, img_size=(96, 96, 96))`},

{id:'swin',g:'Transformers',n:'Swin Transformer / Swin UNETR',
en:'Swin makes attention affordable by computing it only inside small windows, then shifting the windows in the next layer so information crosses window borders. Patch merging halves the resolution stage by stage, giving a CNN-like pyramid. Swin UNETR uses it as a 3D encoder with a U-Net decoder.',
bn:'Swin শুধু ছোট window-এর ভিতরে attention হিসাব করে খরচ কমায়, তারপর পরের layer-এ window সরিয়ে দেয় যাতে তথ্য window-এর সীমানা পেরোয়। Patch merging ধাপে ধাপে রেজোলিউশন অর্ধেক করে — CNN-এর মতো পিরামিড। Swin UNETR এটাকে U-Net decoder-সহ 3D encoder হিসেবে ব্যবহার করে।',
nodes:{},edges:[],
steps:[{en:'An 8×8 grid of patch tokens.',bn:'Patch token-এর 8×8 গ্রিড।'},{en:'Window attention: attention only inside each 4×4 window (4 windows). Cost grows linearly with image size.',bn:'Window attention: প্রতিটা 4×4 window-এর ভিতরে attention (৪টা window)। খরচ ছবির আকারের সাথে রৈখিক।'},{en:'Shifted windows: the next layer shifts windows by 2, so tokens from neighbouring windows now meet.',bn:'Shifted window: পরের layer window ২ ঘর সরায়, পাশের window-এর token-রা এখন মিলিত হয়।'},{en:'Patch merging: 2×2 neighbours are merged, grid becomes 4×4 with more channels, like pooling in a CNN.',bn:'Patch merging: ২×২ প্রতিবেশী মিশে গ্রিড 4×4, channel বেশি — CNN-এর pooling-এর মতো।'}],
x:s=>{let h='';const g=s===3?4:8,c=s===3?48:24,x0=200,y0=40;for(let a=0;a<g;a++)for(let b=0;b<g;b++)h+=`<rect x="${x0+b*c}" y="${y0+a*c}" width="${c-2}" height="${c-2}" rx="3" class="box"/>`;
if(s===1)for(const [a,b] of [[0,0],[0,4],[4,0],[4,4]])h+=`<rect x="${x0+b*24-2}" y="${y0+a*24-2}" width="98" height="98" rx="6" fill="rgba(31,95,214,.12)" stroke="var(--acc2)" stroke-width="2.5"/>`;
if(s===2){h+=`<rect x="${x0+2*24-2}" y="${y0+2*24-2}" width="98" height="98" rx="6" fill="rgba(224,17,95,.12)" stroke="var(--acc)" stroke-width="2.5"/>`;h+=`<path d="M${x0+46} ${y0-6} V${y0+198} M${x0+142} ${y0-6} V${y0+198} M${x0-6} ${y0+46} H${x0+198} M${x0-6} ${y0+142} H${x0+198}" stroke="var(--acc)" stroke-dasharray="5 4" fill="none"/>`}
h+=T(300,280,['tokens','4 local windows','windows shifted by 2','merged: 4×4 grid'][s],'mu');return h},
c:`import timm
swin = timm.create_model("swin_tiny_patch4_window7_224", pretrained=True, num_classes=24)
from monai.networks.nets import SwinUNETR
seg = SwinUNETR(in_channels=1, out_channels=14, feature_size=48)   # args differ across MONAI versions
# older MONAI versions also need img_size=(96, 96, 96)`},

/* ---------- OTHER TASKS ---------- */
{id:'frcnn',g:'Detection & registration',n:'Faster / Mask R-CNN (two-stage detection)',
en:'Two-stage detection: a backbone makes feature maps, a Region Proposal Network suggests boxes that might contain objects, RoIAlign crops features for each proposal, and heads classify each box and refine its coordinates. Mask R-CNN adds a small mask head for instance segmentation (e.g. separating touching cells).',
bn:'দুই-ধাপের detection: backbone feature map বানায়, Region Proposal Network সম্ভাব্য বাক্স প্রস্তাব করে, RoIAlign প্রতিটা প্রস্তাবের feature কাটে, head প্রতিটা বাক্সের class ঠিক করে আর অবস্থান নিখুঁত করে। Mask R-CNN instance segmentation-এর জন্য ছোট mask head যোগ করে (যেমন গায়ে লাগা কোষ আলাদা করা)।',
nodes:{i:nd(65,160,'Image','',90),b:nd(190,160,'Backbone + FPN','multi-scale maps',128),r:nd(340,80,'RPN','anchors → proposals',120),o:nd(340,240,'RoIAlign','crop per box',120),h:nd(520,160,'Heads','class · box · mask',130)},
edges:[['i','b'],['b','r'],['b','o'],['r','o'],['o','h']],
steps:[{on:['i','b'],en:'Backbone (e.g. ResNet-50) + Feature Pyramid Network makes feature maps at several scales.',bn:'Backbone (যেমন ResNet-50) + Feature Pyramid Network কয়েক মাপে feature map বানায়।'},{on:['r'],en:'The RPN slides over the maps with anchor boxes and scores "object or not", keeping ~1000 proposals.',bn:'RPN anchor box নিয়ে ম্যাপে সরে "বস্তু কি না" স্কোর দেয়, ~১০০০ প্রস্তাব রাখে।'},{on:['o'],en:'RoIAlign cuts a fixed-size feature patch for each proposal.',bn:'RoIAlign প্রতিটা প্রস্তাবের জন্য নির্দিষ্ট মাপের feature টুকরো কাটে।'},{on:['h'],en:'Heads output the class, a refined box, and (Mask R-CNN) a mask. Non-maximum suppression removes duplicates.',bn:'Head class, নিখুঁত বাক্স আর (Mask R-CNN-এ) মাস্ক দেয়। Non-maximum suppression duplicate সরায়।'}],
c:`import torchvision
from torchvision.models.detection.faster_rcnn import FastRCNNPredictor
model = torchvision.models.detection.fasterrcnn_resnet50_fpn(weights="DEFAULT")
in_f = model.roi_heads.box_predictor.cls_score.in_features
model.roi_heads.box_predictor = FastRCNNPredictor(in_f, num_classes=2)   # background + nodule
# training: model(images, targets) returns a dict of losses; eval: model(images) returns boxes`},

{id:'yolo',g:'Detection & registration',n:'YOLO (one-stage detection)',
en:'YOLO looks once: the image is divided into a grid, and every cell directly predicts boxes, confidence and class in one forward pass. Very fast (real-time video), so it is popular in endoscopy and dental X-rays. Non-maximum suppression keeps the best box per object.',
bn:'YOLO একবারেই দেখে: ছবিকে গ্রিডে ভাগ করে, প্রতিটা ঘর এক forward pass-এ সরাসরি বাক্স, আত্মবিশ্বাস আর class অনুমান করে। খুব দ্রুত (রিয়েল-টাইম ভিডিও), তাই এন্ডোস্কোপি আর দাঁতের X-ray-তে জনপ্রিয়। Non-maximum suppression প্রতিটা বস্তুর সেরা বাক্স রাখে।',
nodes:{},edges:[],
steps:[{en:'The image is split into a grid (real YOLO uses several grid sizes).',bn:'ছবি গ্রিডে ভাগ (আসল YOLO কয়েক মাপের গ্রিড ব্যবহার করে)।'},{en:'Every cell predicts boxes with a confidence score. Many overlap on the same polyp.',bn:'প্রতিটা ঘর আত্মবিশ্বাসের স্কোরসহ বাক্স অনুমান করে। একই পলিপে অনেকগুলো চাপাচাপি।'},{en:'Non-maximum suppression keeps the highest-scoring box and removes boxes overlapping it by more than an IoU threshold.',bn:'Non-maximum suppression সর্বোচ্চ স্কোরের বাক্স রাখে, IoU সীমার বেশি মেলা বাক্সগুলো সরায়।'}],
x:s=>{let h=`<rect x="170" y="30" width="280" height="250" rx="8" class="box"/><ellipse cx="330" cy="150" rx="46" ry="34" fill="rgba(224,17,95,.25)"/>`;for(let k=1;k<4;k++)h+=`<line x1="${170+k*70}" y1="30" x2="${170+k*70}" y2="280" class="lnk"/><line x1="170" y1="${30+k*62.5}" x2="450" y2="${30+k*62.5}" class="lnk"/>`;
const bx=[[278,110,104,80,.91],[290,100,96,96,.62],[268,124,120,60,.55],[300,120,70,70,.4]];if(s>=1)bx.forEach(([x,y,w,hh,c],k)=>{if(s===2&&k>0)return;h+=`<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="none" stroke="${k?'var(--acc2)':'var(--acc)'}" stroke-width="${k?1.5:3}"/>`+T(x+4,y-4,c.toFixed(2),k?'':'ac',11,'start')});return h},
c:`from ultralytics import YOLO
model = YOLO("yolov8n.pt")                       # pretrained nano model
model.train(data="polyps.yaml", epochs=100, imgsz=640)
results = model("frame.png")                     # boxes, scores, classes`},

{id:'vxm',g:'Detection & registration',n:'VoxelMorph (registration)',
en:'Registration aligns two scans (e.g. the same patient before and after treatment, or a patient to an atlas). VoxelMorph trains a U-Net to output a deformation field: a 3D shift for every voxel. A spatial transformer warps the moving image; the loss rewards similarity to the fixed image and penalizes non-smooth fields. Inference takes under a second instead of minutes.',
bn:'Registration দুটো স্ক্যান মেলায় (যেমন একই রোগীর চিকিৎসার আগে-পরে, বা রোগী থেকে atlas)। VoxelMorph একটা U-Net শেখায় যা deformation field দেয়: প্রতিটা voxel-এর 3D সরণ। Spatial transformer moving ছবিকে বাঁকায়; loss fixed ছবির সাথে মিল পুরস্কৃত করে আর অমসৃণ field শাস্তি দেয়। মিনিটের বদলে এক সেকেন্ডেরও কম সময়ে।',
nodes:{m:nd(80,80,'Moving scan','',110),f:nd(80,240,'Fixed scan','',110),u:nd(240,160,'U-Net','2 channels in',104),p:nd(390,160,'Field φ','3D shift / voxel',116),w:nd(550,80,'Warp','moving ∘ φ',100),l:nd(550,240,'Loss','similarity + smooth',130)},
edges:[['m','u'],['f','u'],['u','p'],['p','w'],['w','l'],['f','l']],
steps:[{on:['m','f'],en:'Two scans: moving (to be bent) and fixed (the target).',bn:'দুটো স্ক্যান: moving (যাকে বাঁকাতে হবে) আর fixed (লক্ষ্য)।'},{on:['u'],en:'They are stacked as two channels and fed to a U-Net.',bn:'দুটোকে দুই channel হিসেবে একসাথে U-Net-এ দেওয়া।'},{on:['p'],en:'The U-Net outputs a dense displacement field φ: 3 numbers (dx, dy, dz) per voxel.',bn:'U-Net একটা ঘন displacement field φ দেয়: প্রতি voxel-এ ৩টা সংখ্যা (dx, dy, dz)।'},{on:['w'],en:'A differentiable spatial transformer resamples the moving scan with φ.',bn:'Differentiable spatial transformer φ দিয়ে moving স্ক্যান resample করে।'},{on:['l'],en:'Loss = (1 − similarity, e.g. local NCC) + λ · smoothness of φ. No ground-truth fields are needed: it is unsupervised.',bn:'Loss = (1 − মিল, যেমন local NCC) + λ · φ-র মসৃণতা। আসল field লাগে না: unsupervised।'}],
c:`import torch
from monai.networks.nets import UNet
from monai.networks.blocks import Warp
from monai.losses import LocalNormalizedCrossCorrelationLoss, BendingEnergyLoss
net = UNet(spatial_dims=3, in_channels=2, out_channels=3, channels=(16, 32, 64, 128), strides=(2, 2, 2))
warp = Warp()
ddf = net(torch.cat([moving, fixed], dim=1))          # dense displacement field
warped = warp(moving, ddf)
loss = LocalNormalizedCrossCorrelationLoss()(warped, fixed) + 0.5 * BendingEnergyLoss()(ddf)`},

{id:'mil',g:'Detection & registration',n:'Attention MIL (pathology slides)',
en:'A pathology whole-slide image can be 100,000 × 100,000 pixels with only one label ("cancer" or not). Multiple-instance learning cuts it into thousands of tiles, encodes each tile, learns an attention weight per tile, and pools the weighted features into one slide prediction. The attention map shows where the model looked. CLAM and pathology foundation models (UNI) follow this pattern.',
bn:'একটা প্যাথলজি slide ১,০০,০০০ × ১,০০,০০০ পিক্সেল হতে পারে, লেবেল মাত্র একটা ("ক্যান্সার" কি না)। Multiple-instance learning একে হাজারো tile-এ কাটে, প্রতিটা tile encode করে, প্রতিটার attention weight শেখে, আর weighted feature মিলিয়ে একটা slide-এর অনুমান দেয়। Attention map দেখায় মডেল কোথায় দেখেছে। CLAM আর প্যাথলজি foundation model (UNI) এই ধাঁচে চলে।',
nodes:{},edges:[],
steps:[{en:'A gigapixel slide, one label for the whole slide.',bn:'একটা gigapixel slide, পুরোটার জন্য একটাই লেবেল।'},{en:'Cut into tiles (e.g. 256×256); each tile is encoded by a pretrained CNN or foundation model into a feature vector.',bn:'Tile-এ কাটা (যেমন 256×256); pretrained CNN বা foundation model প্রতিটা tile-কে feature vector বানায়।'},{en:'An attention network gives each tile a weight. Tumour tiles get high weights.',bn:'Attention নেটওয়ার্ক প্রতিটা tile-কে weight দেয়। টিউমারের tile বেশি weight পায়।'},{en:'Weighted average of tile features → one slide vector → classifier → slide label. Trained only with slide-level labels.',bn:'Tile feature-এর weighted গড় → একটা slide vector → classifier → slide-এর লেবেল। শুধু slide-স্তরের লেবেলে ট্রেন।'}],
x:s=>{const a=[.05,.1,.05,.02,.08,.6,.7,.1,.04,.5,.9,.1,.02,.05,.1,.03];let h='';for(let k=0;k<16;k++){const x=60+(k%4)*52,y=50+Math.floor(k/4)*52;h+=`<rect x="${x}" y="${y}" width="48" height="48" rx="4" fill="${s>=2?`rgba(224,17,95,${a[k]})`:'rgba(120,140,190,.25)'}" class="sw"/>`}
if(s>=1)for(let k=0;k<6;k++)h+=`<rect x="320" y="${50+k*30}" width="${40+((k*37)%50)}" height="20" rx="4" class="done2"/>`;if(s>=1)h+=T(360,240,'tile features','mu');
if(s>=3){h+=`<rect x="470" y="110" width="140" height="60" rx="10" class="cur"/>`+T(540,137,'slide: tumour','',13)+T(540,155,'p = 0.94','mu',11)}return h},
c:`import torch, torch.nn as nn
class AttnMIL(nn.Module):                       # Ilse et al., 2018
    def __init__(s, d=1024, h=256, n_cls=2):
        super().__init__()
        s.att = nn.Sequential(nn.Linear(d, h), nn.Tanh(), nn.Linear(h, 1))
        s.cls = nn.Linear(d, n_cls)
    def forward(s, tiles):                      # tiles: (N_tiles, d) features of one slide
        a = torch.softmax(s.att(tiles), dim=0)  # (N, 1) attention per tile
        slide = (a * tiles).sum(0)              # weighted average
        return s.cls(slide), a`},

/* ---------- GENERATIVE ---------- */
{id:'gan',g:'Generative',n:'GAN / CycleGAN',
en:'Two networks play a game. The generator turns random noise into a fake image; the discriminator tries to tell fake from real. Each improves by beating the other, until fakes look real. CycleGAN uses two generators (MRI→CT and CT→MRI) with a cycle-consistency loss, so it learns without paired scans.',
bn:'দুটো নেটওয়ার্ক একটা খেলা খেলে। Generator random noise থেকে নকল ছবি বানায়; discriminator আসল আর নকল আলাদা করতে চায়। একে অপরকে হারিয়ে দুজনেই উন্নত হয়, শেষে নকল আসলের মতো দেখায়। CycleGAN দুটো generator (MRI→CT আর CT→MRI) আর cycle-consistency loss ব্যবহার করে, তাই জোড়া স্ক্যান ছাড়াই শেখে।',
nodes:{z:nd(70,80,'Noise z','',90),g:nd(220,80,'Generator','',110),f:nd(380,80,'Fake image','',110),r:nd(380,240,'Real image','',110),d:nd(550,160,'Discriminator','real or fake?',130)},
edges:[['z','g'],['g','f'],['f','d'],['r','d']],
steps:[{on:['z','g','f'],en:'The generator turns random noise into an image.',bn:'Generator random noise থেকে ছবি বানায়।'},{on:['r','d'],en:'The discriminator sees real and fake images and outputs "real" probabilities.',bn:'Discriminator আসল আর নকল ছবি দেখে "আসল"-এর সম্ভাবনা দেয়।'},{on:['d'],en:'Discriminator step: update D to score real high and fake low.',bn:'Discriminator ধাপ: D-কে আপডেট, যাতে আসলে বেশি, নকলে কম স্কোর দেয়।'},{on:['g'],en:'Generator step: update G so that D scores its fakes as real. Repeat. Training can be unstable (mode collapse), which is one reason diffusion models took over.',bn:'Generator ধাপ: G-কে আপডেট, যাতে D তার নকলকে আসল বলে। বারবার। ট্রেনিং অস্থির হতে পারে (mode collapse) — diffusion model এগিয়ে যাওয়ার এটা একটা কারণ।'}],
c:`import torch, torch.nn as nn
G = nn.Sequential(nn.Linear(100, 256), nn.ReLU(), nn.Linear(256, 784), nn.Tanh())
D = nn.Sequential(nn.Linear(784, 256), nn.LeakyReLU(0.2), nn.Linear(256, 1))
bce = nn.BCEWithLogitsLoss()
z = torch.randn(64, 100); fake = G(z)
d_loss = bce(D(real), torch.ones(64, 1)) + bce(D(fake.detach()), torch.zeros(64, 1))   # train D
g_loss = bce(D(fake), torch.ones(64, 1))                                               # train G`},

{id:'diff',g:'Generative',n:'Diffusion model',
en:'A diffusion model learns to undo noise. Training: take a real image, add a random amount of Gaussian noise, and train a U-Net to predict that noise. Generation: start from pure noise and remove a bit of predicted noise step by step until an image appears. Conditioning on text or a mask controls what appears. Zhou\'s DiffTumor uses this to create realistic tumours.',
bn:'Diffusion model noise উল্টাতে শেখে। ট্রেনিং: আসল ছবিতে এলোমেলো পরিমাণ Gaussian noise যোগ করে একটা U-Net-কে সেই noise অনুমান করতে শেখানো। তৈরি: খাঁটি noise থেকে শুরু করে ধাপে ধাপে অনুমিত noise সরানো, যতক্ষণ না ছবি আসে। Text বা মাস্ক দিয়ে কী আসবে নিয়ন্ত্রণ। জৌ-এর DiffTumor এভাবে বাস্তবসম্মত টিউমার বানায়।',
nodes:{},edges:[],
steps:[{en:'A clean image x₀ (here: an organ with a lesion).',bn:'একটা পরিষ্কার ছবি x₀ (এখানে: ক্ষতসহ একটা অঙ্গ)।'},{en:'Forward process: add noise over T steps until only noise is left. This needs no learning.',bn:'Forward প্রক্রিয়া: T ধাপে noise যোগ, শেষে শুধু noise। এতে শেখা লাগে না।'},{en:'Training: pick a random step t, make x_t, and train a U-Net ε_θ(x_t, t) to predict the added noise (MSE loss).',bn:'ট্রেনিং: এলোমেলো ধাপ t নিয়ে x_t বানিয়ে U-Net ε_θ(x_t, t)-কে যোগ করা noise অনুমান করতে শেখানো (MSE loss)।'},{en:'Generation: start from pure noise and run the U-Net backwards step by step, removing predicted noise each time.',bn:'তৈরি: খাঁটি noise থেকে শুরু করে U-Net দিয়ে ধাপে ধাপে উল্টো যাওয়া, প্রতিবার অনুমিত noise সরানো।'},{en:'A new, realistic image appears. With a mask condition you control where a synthetic tumour goes.',bn:'নতুন, বাস্তবসম্মত ছবি। মাস্ক শর্ত দিয়ে কৃত্রিম টিউমার কোথায় বসবে ঠিক করা যায়।'}],
x:s=>{let h='';const lv=[0,.25,.5,.75,1];const rev=s>=3;lv.forEach((n,k)=>{const x=40+k*118,act=(s===0&&k===0)||(s===1)||(s===2&&k===2)||(s>=3&&(s===4?k===0:true));
 h+=`<rect x="${x}" y="70" width="92" height="92" rx="8" class="${act?'cur':'box'}"/><g opacity="${1-n*0.9}"><ellipse cx="${x+46}" cy="116" rx="34" ry="28" fill="#c98a6b"/><circle cx="${x+56}" cy="110" r="9" fill="#5a2a1f"/></g>`;
 const rr=R(7+k);for(let q=0;q<Math.round(n*140);q++)h+=`<rect x="${x+4+rr()*84}" y="${74+rr()*84}" width="3" height="3" fill="${rr()>.5?'#fff':'#222'}"/>`;
 h+=T(x+46,184,'t = '+['0','T/4','T/2','3T/4','T'][k],'mu',11)});
h+=`<line x1="40" y1="215" x2="600" y2="215" class="lnk${s===1?' on':''}" marker-end="url(#zA)"/>`+T(320,235,'forward: add noise','mu');
h+=`<line x1="600" y1="260" x2="40" y2="260" class="lnk${rev?' on':''}" marker-end="url(#zA)"/>`+T(320,282,'reverse: U-Net removes noise','mu');return h},
c:`import torch, torch.nn.functional as F
from diffusers import DDPMScheduler, UNet2DModel
sched = DDPMScheduler(num_train_timesteps=1000)
unet = UNet2DModel(sample_size=128, in_channels=1, out_channels=1)
noise = torch.randn_like(x0)
t = torch.randint(0, 1000, (x0.shape[0],))
xt = sched.add_noise(x0, noise, t)                 # forward process
loss = F.mse_loss(unet(xt, t).sample, noise)       # learn to predict the noise`},

/* ---------- SELF-SUPERVISED & FOUNDATION ---------- */
{id:'simclr',g:'Self-supervised & foundation',n:'Contrastive learning (SimCLR / DINO)',
en:'No labels needed. Make two random augmentations (crop, flip, colour) of the same image; the encoder should map them close together and away from other images. After pretraining, the encoder knows useful features and is fine-tuned with few labels. DINO does a similar thing with a teacher–student pair instead of negatives.',
bn:'লেবেল লাগে না। একই ছবির দুটো এলোমেলো augmentation (crop, flip, রং) বানান; encoder দুটোকে কাছাকাছি আর অন্য ছবি থেকে দূরে রাখবে। Pretraining-এর পর encoder দরকারি feature জানে, অল্প লেবেলে fine-tune হয়। DINO negative-এর বদলে teacher–student জোড়া দিয়ে একই রকম কাজ করে।',
nodes:{},edges:[],
steps:[{en:'One image, two random augmented views.',bn:'একটা ছবি, দুটো এলোমেলো augment করা দৃশ্য।'},{en:'Both views and other images in the batch go through the same encoder into an embedding space.',bn:'দুটো দৃশ্য আর batch-এর অন্য ছবি একই encoder দিয়ে embedding space-এ যায়।'},{en:'Contrastive loss pulls the two views of the same image together (positive pair) and pushes other images away (negatives).',bn:'Contrastive loss একই ছবির দুই দৃশ্য কাছে টানে (positive pair) আর অন্য ছবি দূরে ঠেলে (negative)।'}],
x:s=>{let h=`<rect x="40" y="110" width="80" height="80" rx="10" fill="rgba(31,95,214,.3)"/>`+T(80,210,'image','mu');
h+=`<rect x="160" y="60" width="64" height="64" rx="8" fill="rgba(31,95,214,.45)" transform="rotate(-8 192 92)"/><rect x="160" y="180" width="64" height="64" rx="8" fill="rgba(31,95,214,.2)"/>`+T(192,150,'two views','mu');
h+=`<circle cx="470" cy="150" r="120" class="box"/>`+T(470,290,'embedding space','mu');
const pos=s>=2?[[450,140],[468,152]]:[[400,100],[530,200]],neg=s>=2?[[380,70],[560,90],[540,230],[390,230]]:[[440,80],[500,120],[430,200],[500,180]];
if(s>=1){neg.forEach(([x,y])=>{h+=`<circle cx="${x}" cy="${y}" r="9" fill="var(--mute)" opacity=".6"/>`});pos.forEach(([x,y])=>{h+=`<circle cx="${x}" cy="${y}" r="10" fill="var(--acc2)"/>`})}
return h},
c:`import torch, torch.nn.functional as F
def nt_xent(z1, z2, tau=0.1):                      # SimCLR loss
    z = F.normalize(torch.cat([z1, z2]), dim=1)
    sim = z @ z.t() / tau
    sim.fill_diagonal_(float("-inf"))              # ignore self-similarity
    n = z1.shape[0]
    target = torch.cat([torch.arange(n, 2 * n), torch.arange(0, n)])
    return F.cross_entropy(sim, target)
loss = nt_xent(proj(enc(aug(x))), proj(enc(aug(x))))`},

{id:'mae',g:'Self-supervised & foundation',n:'Masked autoencoder (MAE)',
en:'Hide most of the image (75% of patches) and ask the network to rebuild the missing parts. To do that it must understand anatomy and structure. The encoder only sees visible patches, so pretraining is cheap; after pretraining, the decoder is dropped and the encoder is fine-tuned. Zhou\'s Models Genesis is an earlier 3D CT relative (restore corrupted images).',
bn:'ছবির বেশিরভাগ (৭৫% patch) লুকিয়ে নেটওয়ার্ককে হারানো অংশ আবার বানাতে বলা। এর জন্য তাকে গঠন আর শারীরস্থান বুঝতে হয়। Encoder শুধু দেখা patch দেখে, তাই pretraining সস্তা; শেষে decoder বাদ, encoder fine-tune। জৌ-এর Models Genesis এর আগের 3D CT আত্মীয় (নষ্ট ছবি ঠিক করা)।',
nodes:{},edges:[],
steps:[{en:'Split the image into patches.',bn:'ছবিকে patch-এ ভাগ।'},{en:'Randomly mask 75% of patches.',bn:'এলোমেলোভাবে ৭৫% patch ঢেকে দেওয়া।'},{en:'The encoder processes only the 9 visible patches.',bn:'Encoder শুধু দেখা ৯টা patch প্রসেস করে।'},{en:'A light decoder predicts all pixels; the loss is computed only on the masked patches.',bn:'হালকা decoder সব পিক্সেল অনুমান করে; loss শুধু ঢাকা patch-এ।'}],
x:s=>{const vis=[1,5,8,14,19,22,27,30,34];let h='';for(let k=0;k<36;k++){const x=40+(k%6)*34,y=50+Math.floor(k/6)*34,v=vis.includes(k),masked=s>=1&&!v;
 h+=`<rect x="${x}" y="${y}" width="32" height="32" rx="3" fill="${masked?'var(--line)':`hsl(${200+(k%6)*6} 45% ${50+Math.floor(k/6)*4}%)`}"/>`}
if(s>=2){h+=`<rect x="290" y="110" width="110" height="70" rx="10" class="${s===2?'cur':'done2'}"/>`+T(345,140,'Encoder','',13)+T(345,158,'9 tokens','mu',11)}
if(s>=3){h+=`<rect x="420" y="110" width="80" height="70" rx="10" class="cur"/>`+T(460,149,'Decoder','',12);for(let k=0;k<36;k++)h+=`<rect x="${520+(k%6)*16}" y="${90+Math.floor(k/6)*16}" width="15" height="15" fill="hsl(${200+(k%6)*6} 45% ${50+Math.floor(k/6)*4}%)"/>`}
return h},
c:`from transformers import ViTMAEForPreTraining
model = ViTMAEForPreTraining.from_pretrained("facebook/vit-mae-base")   # mask_ratio 0.75 in config
out = model(pixel_values=images)          # images: (B, 3, 224, 224), normalized
out.loss.backward()                       # loss on masked patches only`},

{id:'clip',g:'Self-supervised & foundation',n:'CLIP (image–text)',
en:'CLIP trains an image encoder and a text encoder together so that matching image–caption pairs get similar vectors. In a batch of N pairs, the N×N similarity matrix should be high on the diagonal. Afterwards you can classify with no training ("zero-shot"): compare an image to text prompts like "a CT with a liver tumour". Zhou\'s CLIP-Driven Universal Model uses CLIP text embeddings of organ names.',
bn:'CLIP একটা ছবির encoder আর একটা লেখার encoder একসাথে শেখায়, যাতে মেলা ছবি–ক্যাপশন জোড়ার vector কাছাকাছি হয়। N জোড়ার batch-এ N×N মিলের matrix-এর কর্ণে মান বেশি হওয়া উচিত। পরে ট্রেনিং ছাড়াই শ্রেণিবিভাগ ("zero-shot"): ছবিকে "a CT with a liver tumour"-এর মতো লেখার সাথে তুলনা। জৌ-এর CLIP-Driven Universal Model অঙ্গের নামের CLIP text embedding ব্যবহার করে।',
nodes:{},edges:[],
steps:[{en:'Four images and their four captions.',bn:'চারটা ছবি আর তাদের চারটা ক্যাপশন।'},{en:'Each image and each caption is encoded into a vector of the same size.',bn:'প্রতিটা ছবি আর ক্যাপশন একই মাপের vector-এ encode।'},{en:'A 4×4 table of cosine similarities: every image vs every caption.',bn:'৪×৪ cosine মিলের টেবিল: প্রতিটা ছবি বনাম প্রতিটা ক্যাপশন।'},{en:'Contrastive loss pushes the diagonal (true pairs) up and everything else down.',bn:'Contrastive loss কর্ণ (আসল জোড়া) উপরে আর বাকি সব নিচে ঠেলে।'}],
x:s=>{const im=['CT liver','chest X-ray','skin lesion','retina'],tx=['"liver CT"','"chest X-ray"','"a mole"','"fundus photo"'];let h='';
im.forEach((t,k)=>{h+=`<rect x="20" y="${70+k*52}" width="110" height="42" rx="8" class="${s>=1?'done2':'box'}"/>`+T(75,96+k*52,t,'',12)});
tx.forEach((t,k)=>{h+=`<rect x="${200+k*104}" y="14" width="98" height="38" rx="8" class="${s>=1?'done2':'box'}"/>`+T(249+k*104,38,t,'',11)});
if(s>=2)for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=s>=3?(a===b?.9:.08+((a+b)%3)*.04):.3+((a*3+b)%4)*.08;h+=`<rect x="${206+b*104}" y="${70+a*52}" width="86" height="42" rx="6" fill="rgba(224,17,95,${v})" class="sw"/>`+T(249+b*104,96+a*52,v.toFixed(2),'',11)}
return h},
c:`from transformers import CLIPModel, CLIPProcessor
model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
proc = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
inputs = proc(text=["a chest X-ray", "a skin lesion"], images=img, return_tensors="pt", padding=True)
probs = model(**inputs).logits_per_image.softmax(dim=1)   # zero-shot classification`},

{id:'sam',g:'Self-supervised & foundation',n:'SAM / MedSAM (promptable segmentation)',
en:'Segment Anything (Meta, 2023) has a heavy image encoder that runs once per image, a prompt encoder for clicks or boxes, and a light mask decoder that returns masks in milliseconds for each new prompt. MedSAM fine-tuned it on about 1.5 million medical image–mask pairs and works best with box prompts. Good for interactive annotation tools.',
bn:'Segment Anything (Meta, 2023)-এ একটা ভারী image encoder প্রতি ছবিতে একবার চলে, একটা prompt encoder ক্লিক বা বাক্সের জন্য, আর একটা হালকা mask decoder প্রতিটা নতুন prompt-এ মিলিসেকেন্ডে মাস্ক দেয়। MedSAM প্রায় ১৫ লাখ মেডিকেল ছবি–মাস্ক জোড়ায় fine-tune করা, box prompt-এ সবচেয়ে ভালো। Interactive annotation টুলের জন্য উপযোগী।',
nodes:{i:nd(80,80,'Image','CT slice',100),e:nd(250,80,'Image encoder','ViT, run once',128),p:nd(80,240,'Prompt','point / box',100),q:nd(250,240,'Prompt encoder','',128),d:nd(430,160,'Mask decoder','light, fast',120),m:nd(570,160,'Masks','+ quality scores',100)},
edges:[['i','e'],['p','q'],['e','d'],['q','d'],['d','m']],
steps:[{on:['i','e'],en:'The image encoder (a ViT) turns the image into an embedding once. This is the slow part.',bn:'Image encoder (একটা ViT) ছবিকে একবার embedding-এ বদলায়। এটাই ধীর অংশ।'},{on:['p','q'],en:'The user clicks a point or draws a box; the prompt encoder turns it into tokens.',bn:'ব্যবহারকারী একটা বিন্দুতে ক্লিক বা বাক্স আঁকেন; prompt encoder সেটাকে token বানায়।'},{on:['d'],en:'The mask decoder combines both with cross-attention.',bn:'Mask decoder cross-attention দিয়ে দুটো মেলায়।'},{on:['m'],en:'It returns a few candidate masks with confidence scores. New prompt → new mask instantly, without re-running the encoder.',bn:'কয়েকটা সম্ভাব্য মাস্ক আর আত্মবিশ্বাসের স্কোর দেয়। নতুন prompt → তৎক্ষণাৎ নতুন মাস্ক, encoder আবার না চালিয়েই।'}],
c:`import numpy as np
from segment_anything import sam_model_registry, SamPredictor
sam = sam_model_registry["vit_b"](checkpoint="sam_vit_b_01ec64.pth")   # MedSAM ships a vit_b checkpoint too
pred = SamPredictor(sam)
pred.set_image(rgb_slice)                              # HxWx3 uint8, encoder runs once
masks, scores, _ = pred.predict(box=np.array([x0, y0, x1, y1]), multimask_output=False)`},

/* ---------- ADAPTATION & LANGUAGE ---------- */
{id:'lora',g:'Adaptation & language',n:'LoRA (parameter-efficient fine-tuning)',
en:'Fine-tuning a huge model changes millions of weights. LoRA freezes the original weight matrix W and learns a small low-rank update B·A beside it: W′ = W + B·A. With rank r = 8 on a 1024×1024 layer you train 16,384 numbers instead of 1,048,576 (1.6%). Common for adapting foundation and language models on one GPU.',
bn:'বিশাল মডেল fine-tune করলে লাখো weight বদলায়। LoRA আসল weight matrix W জমিয়ে রাখে আর পাশে একটা ছোট low-rank আপডেট B·A শেখে: W′ = W + B·A। 1024×1024 layer-এ r = 8 হলে ১০,৪৮,৫৭৬-এর বদলে ১৬,৩৮৪টা সংখ্যা (১.৬%) ট্রেন। এক GPU-তে foundation আর language model মানাতে প্রচলিত।',
nodes:{},edges:[],
steps:[{en:'A pretrained weight matrix W (frozen, grey).',bn:'একটা pretrained weight matrix W (জমানো, ধূসর)।'},{en:'Add two thin matrices: B (d × r) and A (r × k), with small rank r.',bn:'দুটো পাতলা matrix যোগ: B (d × r) আর A (r × k), ছোট rank r।'},{en:'Only A and B are trained. The output is W·x + B·A·x. After training, B·A can be merged into W, so inference costs nothing extra.',bn:'শুধু A আর B ট্রেন হয়। Output = W·x + B·A·x। ট্রেনিং শেষে B·A-কে W-তে মিশিয়ে দেওয়া যায়, inference-এ বাড়তি খরচ নেই।'}],
x:s=>{let h=`<rect x="60" y="50" width="200" height="200" rx="6" fill="var(--line)"/>`+T(160,155,'W (frozen)','',14)+T(160,272,'1024 × 1024','mu',11);
if(s>=1){h+=T(290,158,'+','',26);h+=`<rect x="320" y="50" width="24" height="200" rx="4" class="${s===2?'cur':'done2'}"/>`+T(332,272,'B','',12)+T(358,158,'×','',20);h+=`<rect x="380" y="140" width="200" height="24" rx="4" class="${s===2?'cur':'done2'}"/>`+T(480,186,'A (r = 8)','',12)}
if(s>=2)h+=T(470,90,'trainable: 1.6%','ac',14);return h},
c:`from peft import LoraConfig, get_peft_model
from transformers import AutoModelForImageClassification
base = AutoModelForImageClassification.from_pretrained("google/vit-base-patch16-224", num_labels=24,
                                                       ignore_mismatched_sizes=True)
cfg = LoraConfig(r=8, lora_alpha=16, target_modules=["query", "value"], lora_dropout=0.1,
                 modules_to_save=["classifier"])
model = get_peft_model(base, cfg)
model.print_trainable_parameters()        # only a small % is trainable`},

{id:'llm',g:'Adaptation & language',n:'Language model (next-token Transformer)',
en:'A large language model is a Transformer decoder trained to predict the next token. A causal mask stops each token from looking at future tokens. Radiology report generation, RadGPT-style datasets and medical chat assistants all build on this, often combined with an image encoder (vision-language models such as LLaVA-Med).',
bn:'একটা বড় language model হলো পরের token অনুমান করতে শেখা Transformer decoder। Causal mask প্রতিটা token-কে ভবিষ্যতের token দেখতে দেয় না। রেডিওলজি রিপোর্ট তৈরি, RadGPT-ধাঁচের ডেটাসেট আর মেডিকেল চ্যাট সহকারী সবই এর উপর, প্রায়ই একটা image encoder-এর সাথে (LLaVA-Med-এর মতো vision-language model)।',
nodes:{},edges:[],
steps:[{en:'Text is split into tokens.',bn:'লেখাকে token-এ ভাগ।'},{en:'Causal mask: token i may attend only to tokens 1…i (the triangle).',bn:'Causal mask: token i শুধু 1…i token দেখতে পারে (ত্রিভুজ)।'},{en:'The model outputs a probability for every word in its vocabulary as the next token.',bn:'মডেল শব্দভান্ডারের প্রতিটা শব্দের জন্য পরের token হওয়ার সম্ভাবনা দেয়।'},{en:'Pick one (greedy or sampling), append it, repeat. Training loss = cross-entropy of the true next token.',bn:'একটা বাছা (greedy বা sampling), যোগ করা, আবার। ট্রেনিং loss = আসল পরের token-এর cross-entropy।'}],
x:s=>{const tk=['The','liver','shows','a'];let h='';tk.forEach((t,k)=>{h+=`<rect x="${30+k*80}" y="30" width="74" height="36" rx="8" class="done2"/>`+T(67+k*80,53,t,'',12)});
if(s>=3)h+=`<rect x="350" y="30" width="80" height="36" rx="8" class="cur"/>`+T(390,53,'lesion','ac',12);
if(s>=1)for(let a=0;a<4;a++)for(let b=0;b<4;b++)h+=`<rect x="${40+b*40}" y="${90+a*40}" width="36" height="36" rx="4" fill="${b<=a?'rgba(31,95,214,.45)':'var(--line)'}"/>`;if(s>=1)h+=T(120,265,'causal mask','mu');
if(s>=2){const P=[['lesion',.46],['mass',.21],['normal',.12],['cyst',.09]];P.forEach(([w,p],k)=>{h+=`<rect x="300" y="${110+k*36}" width="${p*500}" height="26" rx="4" class="${k===0?'barhi':'barlo'}"/>`+T(296,128+k*36,w,'',12,'end')+T(306+p*500,128+k*36,p.toFixed(2),'mu',11,'start')})}
return h},
c:`from transformers import AutoModelForCausalLM, AutoTokenizer
tok = AutoTokenizer.from_pretrained("gpt2")
lm = AutoModelForCausalLM.from_pretrained("gpt2")
ids = tok("The liver shows a", return_tensors="pt").input_ids
out = lm.generate(ids, max_new_tokens=10, do_sample=False)
print(tok.decode(out[0]))
# training: lm(input_ids=ids, labels=ids).loss  -> next-token cross-entropy`}
];

window.zooInit=function(r,H){const {B,stepper,esc,$,$$}=H;let cur=Z[0];const svg=$('.zsvg',r),desc=$('.zdesc',r),code=$('.zcode code',r),list=$('.zlist',r);
const groups=[...new Set(Z.map(m=>m.g))];
list.innerHTML=groups.map(g=>`<div class="zg"><span class="zgt">${esc(g)}</span>${Z.filter(m=>m.g===g).map(m=>`<button data-z="${m.id}">${esc(m.n)}</button>`).join('')}</div>`).join('')+`<div class="zg"><span class="zgt">${B('Elsewhere in this notebook','এই নোটবুকের অন্য জায়গায়')}</span><a href="#unet">U-Net / UNet++</a><a href="#se">SE block</a><a href="#transfer">SuPreM transfer</a><a href="#conv">Convolution</a></div>`;
const edgeXY=(a,b)=>{const [x1,y1,w1,h1]=a,[x2,y2,w2,h2]=b,dx=x2-x1,dy=y2-y1;const f=(w,h)=>Math.min(Math.abs(dx)>0?(w/2)/Math.abs(dx):1e9,Math.abs(dy)>0?(h/2)/Math.abs(dy):1e9);const t1=f(w1,h1),t2=f(w2,h2)+0.04;return[x1+dx*t1,y1+dy*t1,x2-dx*t2,y2-dy*t2]};
const draw=(s,cap)=>{const st=cur.steps[s],on=new Set(st.on||[]),done=new Set();cur.steps.slice(0,s).forEach(p=>(p.on||[]).forEach(k=>done.add(k)));
 let h=`<defs><marker id="zA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="mk"/></marker><marker id="zB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="mka"/></marker></defs>`;
 cur.edges.forEach(([a,b])=>{const A=cur.nodes[a],Bn=cur.nodes[b];const act=on.has(b)&&(on.has(a)||done.has(a));const [x1,y1,x2,y2]=edgeXY(A,Bn);h+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="lnk${act?' on':''}" marker-end="url(#${act?'zB':'zA'})"/>`});
 Object.entries(cur.nodes).forEach(([k,[x,y,w,hh,l,sub]])=>{h+=`<rect x="${x-w/2}" y="${y-hh/2}" width="${w}" height="${hh}" rx="10" class="${on.has(k)?'cur':done.has(k)?'done2':'box'}"/><text x="${x}" y="${sub?y-2:y+5}" text-anchor="middle" font-weight="600" font-size="12.5">${l}</text>${sub?`<text x="${x}" y="${y+14}" text-anchor="middle" font-size="11" class="mu">${sub}</text>`:''}`});
 if(cur.x)h+=cur.x(s);svg.innerHTML=h;cap.innerHTML=B(`${s+1}/${cur.steps.length} · ${st.en}`,`${s+1}/${cur.steps.length} · ${st.bn}`)};
const stp=stepper(r,()=>cur.steps.length,draw,1700);
const pick=id=>{cur=Z.find(m=>m.id===id)||Z[0];$$('[data-z]',list).forEach(b=>b.classList.toggle('sel',b.dataset.z===cur.id));desc.innerHTML=`<h3>${esc(cur.n)}</h3>${B(cur.en,cur.bn)}`;code.textContent=cur.c;stp.stop();stp.go(0)};
list.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)pick(b.dataset.z)});
$('.zcp',r).addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(cur.c);b.classList.add('okd');setTimeout(()=>b.classList.remove('okd'),1500)}catch(_){}});
pick(Z[0].id);return pick};
})();
