(function () {
  'use strict';
  var root = document.getElementById('quiz');
  if (!root) return;

  /* ---------- text ---------- */
  var UI = {
    en: {
      qn: 'Question {n} of 10', back: 'Back', again: 'Start again',
      leaveT: 'This quiz is for shop owners',
      leaveP: 'Thanks for stopping by. If you want to see what ShopMate does, you can read about it or look at the help guides.',
      leaveA: 'About ShopMate', leaveB: 'Help and guides',
      resT: 'Your Shop Readiness Score', outOf: 'out of 20',
      note: 'This score comes only from your answers. It is a quick self-check, not an audit.',
      band: ['Needs work', 'Getting there', 'Strong'],
      tipsT: 'What to fix first', none: 'No weak spots found. Nice work.',
      good: '{n} of 7 areas already look good.',
      fix: 'Fix all with ShopMate', fixNote: 'Rs. 499 launch price, one shop. You can install and try it first.',
      wa: 'Ask on WhatsApp', more: 'ShopMate for your shop', retake: 'Take the quiz again',
      med: 'ShopMate does not replace your drug licence records. Follow your local rules.',
      lbl: { rcpt: 'Receipts', dues: 'Udhaar and dues', list: 'Customer list' }
    },
    hi: {
      qn: 'सवाल {n} / 10', back: 'पीछे', again: 'फिर से शुरू करें',
      leaveT: 'यह क्विज़ दुकानदारों के लिए है',
      leaveP: 'आने के लिए धन्यवाद। ShopMate क्या करता है, यह जानना चाहें तो इसके बारे में पढ़ें या हेल्प गाइड देखें।',
      leaveA: 'ShopMate के बारे में', leaveB: 'हेल्प गाइड',
      resT: 'आपका शॉप रेडीनेस स्कोर', outOf: '20 में से',
      note: 'यह स्कोर सिर्फ़ आपके जवाबों से बना है। यह एक तेज़ सेल्फ़-चेक है, ऑडिट नहीं।',
      band: ['सुधार चाहिए', 'सही रास्ते पर', 'बहुत अच्छा'],
      tipsT: 'पहले क्या ठीक करें', none: 'कोई कमज़ोर जगह नहीं मिली। बहुत बढ़िया।',
      good: '7 में से {n} जगहें पहले से अच्छी हैं।',
      fix: 'सब कुछ ShopMate से ठीक करें', fixNote: '₹499 लॉन्च कीमत, एक दुकान के लिए। पहले इंस्टॉल करके आज़मा सकते हैं।',
      wa: 'WhatsApp पर पूछें', more: 'आपकी दुकान के लिए ShopMate', retake: 'क्विज़ फिर से दें',
      med: 'ShopMate आपके ड्रग लाइसेंस के रिकॉर्ड की जगह नहीं लेता। अपने स्थानीय नियम मानिए।',
      lbl: { rcpt: 'रसीद', dues: 'उधार और बकाया', list: 'ग्राहक लिस्ट' }
    }
  };

  var SHOPS = [
    ['jeweller', 'Jeweller', 'ज्वैलर', '/jewellery-shop-billing-app'],
    ['electronics', 'Electronics', 'इलेक्ट्रॉनिक्स', '/electronics-shop-billing-app'],
    ['general', 'General / kirana store', 'जनरल / किराना', '/kirana-store-billing-app'],
    ['clothing', 'Clothing / footwear', 'कपड़ा / फ़ुटवियर', '/clothing-store-billing-app'],
    ['medical', 'Medical store', 'मेडिकल स्टोर', '/medical-store-billing-app'],
    ['other', 'Other shop', 'अन्य दुकान', '/gst-billing-app']
  ];

  /* Q(id, [en,hi], [[en,hi,points],...], [tipEn,tipHi]) */
  function Q(id, t, o, tip) { return { id: id, t: t, o: o, tip: tip }; }

  var B = {
    lang: Q('lang', ['Choose your language', 'अपनी भाषा चुनिए'], [['English', 'English', 0], ['हिंदी', 'हिंदी', 0]]),
    keeper: Q('keeper', ['Are you a shopkeeper?', 'क्या आप दुकानदार हैं?'], [['Yes, I run a shop', 'हाँ, मेरी दुकान है', 0], ['No', 'नहीं', 0]]),
    shop: Q('shop', ['Which type of shop do you own?', 'आपकी दुकान किस तरह की है?'], SHOPS.map(function (s) { return [s[1], s[2], 0]; })),
    rcpt: Q('rcpt', ['How do you hand over receipts to your customers?', 'ग्राहक को रसीद कैसे देते हैं?'],
      [['Hand-written receipt', 'हाथ की रसीद', 1], ['Nothing', 'कुछ नहीं', 0], ['I note it in a diary', 'डायरी में लिख लेता हूँ', 1], ['Offline Excel', 'ऑफ़लाइन Excel', 1], ['A billing app', 'बिलिंग ऐप', 2], ["I don't know", 'पता नहीं', 0]],
      ['Give every customer a proper bill. ShopMate makes item-wise GST invoices as PDF that you can share or print.',
       'हर ग्राहक को सही बिल दीजिए। ShopMate आइटम-वाइज़ GST इनवॉइस PDF में बनाता है, जिसे शेयर या प्रिंट कर सकते हैं।']),
    dues: Q('dues', ['Do your customers take items or valuables on udhaar or dues?', 'क्या आपके ग्राहक सामान या क़ीमती चीज़ें उधार / बकाया पर लेते हैं?'],
      [['Yes', 'हाँ', 0], ['No', 'नहीं', 2]]),
    duesA: Q('duesA', ['How do you remind customers about their dues?', 'ग्राहकों को उनके बकाया की याद कैसे दिलाते हैं?'],
      [['I call them', 'फ़ोन करता हूँ', 1], ['I do not remind them', 'याद नहीं दिलाता', 0], ['By WhatsApp', 'WhatsApp से', 2]],
      ['Keep dues in one place and remind on time. ShopMate tracks customer dues and sends a WhatsApp reminder from the customer page.',
       'बकाया एक जगह रखिए और समय पर याद दिलाइए। ShopMate ग्राहक का बकाया दिखाता है और ग्राहक के पेज से WhatsApp रिमाइंडर भेजता है।']),
    list: Q('list', ['How do you keep the list of customers who buy from your shop?', 'आपकी दुकान से ख़रीदने वाले ग्राहकों की लिस्ट कैसे रखते हैं?'],
      [['A manual list or WhatsApp contacts', 'हाथ से लिस्ट या WhatsApp कॉन्टैक्ट', 1], ['In an app or software', 'ऐप या सॉफ़्टवेयर में', 2], ['I do not keep a list', 'लिस्ट नहीं रखता', 0]],
      ["Save each customer with their bills, dues and bookings. ShopMate keeps all of it on the customer's page.",
       'हर ग्राहक के साथ उसके बिल, बकाया और बुकिंग सेव कीजिए। ShopMate यह सब ग्राहक के पेज पर रखता है।'])
  };

  function S3(a, b, c) { return [[a[0], a[1], 0], [b[0], b[1], 1], [c[0], c[1], 2]]; }
  var LOWSTOCK = ['Set a low-stock alert level for each item, so you restock before the shelf is empty. ShopMate shows low-stock alerts.',
                  'हर आइटम के लिए कम-स्टॉक अलर्ट लेवल रखिए, ताकि शेल्फ़ ख़ाली होने से पहले माल मँगा लें। ShopMate कम-स्टॉक अलर्ट दिखाता है।'];
  var SUPPLIER = ['Save your suppliers in one place. ShopMate keeps a supplier list and lets you send an item list.',
                  'अपने सप्लायर एक जगह सेव कीजिए। ShopMate सप्लायर लिस्ट रखता है और आइटम लिस्ट भेजने देता है।'];
  var DAYBOOK = ['Check the day in one place. ShopMate has a Day Book and reports for sales, GST billed and profit.',
                 'दिन का हिसाब एक जगह देखिए। ShopMate में डे बुक है और बिक्री, GST और मुनाफ़े की रिपोर्ट मिलती है।'];

  var SHOPQ = {
    jeweller: [
      Q('s7', ['How do you fix the gold and silver rate on a bill?', 'बिल पर सोने-चाँदी का भाव कैसे तय करते हैं?'],
        S3(['From memory', 'याद से'], ['I note it in a diary or ask the market each time', 'डायरी में लिखता हूँ या हर बार बाज़ार से पूछता हूँ'], ["I keep the day's rate in one place", 'दिन का भाव एक जगह रखता हूँ']),
        ["Keep the day's rate in one place. ShopMate shows the gold and silver rate on the home screen. Set it yourself or fetch it online, and check it against your local market.",
         'दिन का भाव एक जगह रखिए। ShopMate होम स्क्रीन पर सोने-चाँदी का भाव दिखाता है। आप ख़ुद सेट कर सकते हैं या ऑनलाइन ला सकते हैं, और अपने स्थानीय बाज़ार से मिला लीजिए।']),
      Q('s8', ['How do you bill weight and making charges?', 'वज़न और मेकिंग चार्ज का बिल कैसे बनाते हैं?'],
        S3(['I work it out by hand', 'हाथ से जोड़ता हूँ'], ['With a calculator or a sheet', 'कैलकुलेटर या शीट से'], ['Billing software does it', 'बिलिंग सॉफ़्टवेयर करता है']),
        ['Bill gold and silver by weight and put the making charges on the bill. ShopMate supports weight-based billing with making charges.',
         'सोना-चाँदी वज़न के हिसाब से बिल कीजिए और मेकिंग चार्ज बिल पर दिखाइए। ShopMate वज़न के हिसाब से बिलिंग और मेकिंग चार्ज देता है।']),
      Q('s9', ['How do you record advance bookings and orders?', 'एडवांस बुकिंग और ऑर्डर कैसे दर्ज करते हैं?'],
        S3(['I remember them', 'याद रखता हूँ'], ['In a diary', 'डायरी में'], ["Saved with the customer's record", 'ग्राहक के रिकॉर्ड के साथ']),
        ["Take an advance booking and see it on the customer's page. ShopMate does this for jewellery shops.",
         'एडवांस बुकिंग लीजिए और उसे ग्राहक के पेज पर देखिए। ShopMate ज्वैलरी दुकानों के लिए यह करता है।']),
      Q('s10', ['How do you record old gold or silver exchange?', 'पुराने सोने-चाँदी का एक्सचेंज कैसे दर्ज करते हैं?'],
        S3(['I keep no record', 'कोई रिकॉर्ड नहीं रखता'], ['I write it in a diary', 'डायरी में लिखता हूँ'], ['It goes on the bill', 'बिल में दर्ज होता है']),
        ['Record old-metal exchange on the bill. ShopMate has old-metal exchange for jewellery billing.',
         'पुराने धातु का एक्सचेंज बिल में दर्ज कीजिए। ShopMate में ज्वैलरी बिलिंग के लिए पुराने धातु का एक्सचेंज है।'])
    ],
    electronics: [
      Q('s7', ['How do you record serial numbers, IMEI and warranty?', 'सीरियल नंबर, IMEI और वारंटी कैसे दर्ज करते हैं?'],
        S3(['I do not note them', 'नोट नहीं करता'], ['On a paper slip', 'काग़ज़ की पर्ची पर'], ['They are printed on the bill', 'बिल पर छपते हैं']),
        ['Put brand, warranty and serial or IMEI on the bill. ShopMate does this in the Electronics shop type.',
         'ब्रांड, वारंटी और सीरियल या IMEI बिल पर डालिए। ShopMate इलेक्ट्रॉनिक्स शॉप टाइप में यह करता है।']),
      Q('s8', ['How do you know when chargers, cables or earbuds are running out?', 'चार्जर, केबल या ईयरबड्स ख़त्म होने का कैसे पता चलता है?'],
        S3(['When a customer asks', 'जब ग्राहक माँगता है'], ['I check the shelves now and then', 'कभी-कभी शेल्फ़ देखता हूँ'], ['I get a low-stock alert', 'कम-स्टॉक अलर्ट मिलता है']), LOWSTOCK),
      Q('s9', ['How do you keep track of returns and replacements?', 'रिटर्न और रिप्लेसमेंट का हिसाब कैसे रखते हैं?'],
        S3(['I keep no record', 'कोई रिकॉर्ड नहीं'], ['A note in a diary', 'डायरी में नोट'], ["Linked to the customer's saved bill", 'ग्राहक के सेव किए बिल से जुड़ा']),
        ["Keep every return or replacement linked to the original bill. ShopMate saves each customer's bills, so you can find the original quickly.",
         'हर रिटर्न या रिप्लेसमेंट को असली बिल से जोड़िए। ShopMate हर ग्राहक के बिल सेव रखता है, इसलिए असली बिल जल्दी मिल जाता है।']),
      Q('s10', ['Can you give a GST bill to a business customer?', 'क्या आप बिज़नेस ग्राहक को GST बिल दे सकते हैं?'],
        S3(['No', 'नहीं'], ['A hand-written GST bill', 'हाथ से लिखा GST बिल'], ['An item-wise GST invoice (PDF)', 'आइटम-वाइज़ GST इनवॉइस (PDF)']),
        ['Give business customers a proper GST invoice. ShopMate makes item-wise GST invoices as PDF.',
         'बिज़नेस ग्राहकों को सही GST इनवॉइस दीजिए। ShopMate आइटम-वाइज़ GST इनवॉइस PDF में बनाता है।'])
    ],
    general: [
      Q('s7', ['How do you know when to reorder an item?', 'किसी आइटम का दोबारा ऑर्डर कब करना है, कैसे पता चलता है?'],
        S3(['When the shelf is empty', 'जब शेल्फ़ ख़ाली हो जाए'], ['I check by eye', 'नज़र से देखता हूँ'], ['A low-stock alert level for each item', 'हर आइटम का कम-स्टॉक अलर्ट लेवल']), LOWSTOCK),
      Q('s8', ['How do you bill packaged items?', 'पैकेट वाले सामान का बिल कैसे बनाते हैं?'],
        S3(['I type each price by hand', 'हर क़ीमत हाथ से डालता हूँ'], ['Bill book and calculator', 'बिल बुक और कैलकुलेटर'], ['I scan the barcode', 'बारकोड स्कैन करता हूँ']),
        ['Scan the barcode on the packet to add it to the bill. ShopMate does this. A barcode holds no price, so you enter the price once and ShopMate remembers it.',
         'पैकेट का बारकोड स्कैन करके बिल में जोड़िए। ShopMate यह करता है। बारकोड में क़ीमत नहीं होती, इसलिए क़ीमत एक बार डालिए और ShopMate उसे याद रखता है।']),
      Q('s9', ['How do you manage supplier orders?', 'सप्लायर के ऑर्डर कैसे संभालते हैं?'],
        S3(['By phone call', 'फ़ोन करके'], ['I note them in a diary', 'डायरी में लिखता हूँ'], ['A saved supplier list', 'सेव की हुई सप्लायर लिस्ट']), SUPPLIER),
      Q('s10', ['How do you check the day\'s sales and cash?', 'दिन की बिक्री और कैश कैसे मिलाते हैं?'],
        S3(['I do not check', 'नहीं मिलाता'], ['I count the cash at night', 'रात को कैश गिनता हूँ'], ['I check the Day Book', 'डे बुक देखता हूँ']), DAYBOOK)
    ],
    clothing: [
      Q('s7', ['How do you keep track of sizes and colours?', 'साइज़ और रंग का हिसाब कैसे रखते हैं?'],
        S3(['I remember', 'याद रखता हूँ'], ['On slips or in a diary', 'पर्ची या डायरी में'], ['Saved for each item', 'हर आइटम के साथ सेव']),
        ['Record size and colour for each item. ShopMate has size and colour in the Clothing and Footwear shop type.',
         'हर आइटम का साइज़ और रंग दर्ज कीजिए। ShopMate के क्लोदिंग और फ़ुटवियर शॉप टाइप में साइज़ और रंग है।']),
      Q('s8', ['How do you find out that a fast-selling size is running out?', 'तेज़ बिकने वाला साइज़ ख़त्म हो रहा है, यह कैसे पता चलता है?'],
        S3(['When it is gone', 'जब ख़त्म हो जाता है'], ['I check often', 'अक्सर देखता हूँ'], ['I get a low-stock alert', 'कम-स्टॉक अलर्ट मिलता है']),
        ['Get an alert before a fast-selling size runs out. ShopMate has low-stock alerts.',
         'तेज़ बिकने वाला साइज़ ख़त्म होने से पहले अलर्ट पाइए। ShopMate में कम-स्टॉक अलर्ट है।']),
      Q('s9', ['How do you give discounts during sales and festivals?', 'सेल और त्योहार में डिस्काउंट कैसे देते हैं?'],
        S3(['By guess', 'अंदाज़े से'], ['I calculate by hand', 'हाथ से जोड़ता हूँ'], ['In Rs. or % on the item or bill', 'आइटम या बिल पर ₹ या % में']),
        ['Give a discount in Rs. or % on one item or the whole bill. ShopMate shows the discount given in reports.',
         'किसी एक आइटम या पूरे बिल पर ₹ या % में डिस्काउंट दीजिए। ShopMate रिपोर्ट में दिया गया डिस्काउंट दिखाता है।']),
      Q('s10', ['How do you hold an item for a customer who wants to reserve it?', 'जो ग्राहक कोई आइटम रिज़र्व करना चाहता है, उसे कैसे रखते हैं?'],
        S3(['I remember', 'याद रखता हूँ'], ['I write it in a diary', 'डायरी में लिखता हूँ'], ['I record it as a booking', 'बुकिंग के रूप में दर्ज करता हूँ']),
        ['Record a reservation as a booking. ShopMate has bookings for customers who want to reserve an item.',
         'रिज़र्वेशन को बुकिंग की तरह दर्ज कीजिए। ShopMate में आइटम रिज़र्व करने वाले ग्राहकों के लिए बुकिंग है।'])
    ],
    medical: [
      Q('s7', ['How do you track medicine expiry dates?', 'दवाओं की एक्सपायरी डेट कैसे देखते हैं?'],
        S3(['I check the shelves by eye', 'शेल्फ़ पर नज़र से'], ['In a register or diary', 'रजिस्टर या डायरी में'], ['I get expiry alerts', 'एक्सपायरी अलर्ट मिलते हैं']),
        ['See stock that is about to expire. ShopMate keeps the expiry date for each item and shows expiry alerts in the Medical store type.',
         'जो स्टॉक एक्सपायर होने वाला है, उसे पहले देखिए। ShopMate मेडिकल स्टोर टाइप में हर आइटम की एक्सपायरी डेट रखता है और एक्सपायरी अलर्ट दिखाता है।']),
      Q('s8', ['How do you record batch numbers?', 'बैच नंबर कैसे दर्ज करते हैं?'],
        S3(['I do not record them', 'दर्ज नहीं करता'], ['In a register', 'रजिस्टर में'], ['Saved with each item', 'हर आइटम के साथ सेव']),
        ['Save the batch number with each item. ShopMate keeps batch number and expiry date for each item.',
         'हर आइटम के साथ बैच नंबर सेव कीजिए। ShopMate हर आइटम का बैच नंबर और एक्सपायरी डेट रखता है।']),
      Q('s9', ['How do you bill strips and bottles?', 'स्ट्रिप और बोतल का बिल कैसे बनाते हैं?'],
        S3(['By hand', 'हाथ से'], ['With a calculator', 'कैलकुलेटर से'], ['Units on each item', 'हर आइटम पर यूनिट']),
        ['Bill by the right unit. ShopMate items have units such as strips and bottles.',
         'सही यूनिट के हिसाब से बिल कीजिए। ShopMate के आइटम में स्ट्रिप और बोतल जैसी यूनिट होती हैं।']),
      Q('s10', ['How do you manage supplier orders?', 'सप्लायर के ऑर्डर कैसे संभालते हैं?'],
        S3(['By phone call', 'फ़ोन करके'], ['I note them in a diary', 'डायरी में लिखता हूँ'], ['A saved supplier list', 'सेव की हुई सप्लायर लिस्ट']), SUPPLIER)
    ],
    other: [
      Q('s7', ["How do you see the day's sales?", 'दिन की बिक्री कैसे देखते हैं?'],
        S3(['I do not check', 'नहीं देखता'], ['I add it up at night', 'रात को जोड़ता हूँ'], ['I check the Day Book', 'डे बुक देखता हूँ']), DAYBOOK),
      Q('s8', ['How do you keep track of your stock?', 'अपने स्टॉक का हिसाब कैसे रखते हैं?'],
        S3(['I do not track it', 'नहीं रखता'], ['In a register', 'रजिस्टर में'], ['With low-stock alerts', 'कम-स्टॉक अलर्ट के साथ']), LOWSTOCK),
      Q('s9', ['How do you know your profit?', 'अपना मुनाफ़ा कैसे जानते हैं?'],
        S3(['I do not know', 'पता नहीं'], ['I estimate at month end', 'महीने के अंत में अंदाज़ा लगाता हूँ'], ['A report shows it', 'रिपोर्ट में दिखता है']),
        ['See profit in a report. ShopMate reports show sales, GST billed, discount given and profit.',
         'मुनाफ़ा रिपोर्ट में देखिए। ShopMate की रिपोर्ट में बिक्री, GST, दिया गया डिस्काउंट और मुनाफ़ा दिखता है।']),
      Q('s10', ['Do you have a backup of your bills and customers?', 'क्या आपके बिल और ग्राहकों का बैकअप है?'],
        S3(['No backup', 'बैकअप नहीं है'], ['Sometimes, by photo or copy', 'कभी-कभी, फ़ोटो या कॉपी से'], ['Backup and restore in an app', 'ऐप में बैकअप और रिस्टोर']),
        ['Back up your bills and customers. ShopMate has backup and restore, and cloud sync copies your data to your other phone.',
         'अपने बिल और ग्राहकों का बैकअप रखिए। ShopMate में बैकअप और रिस्टोर है, और क्लाउड सिंक आपका डेटा आपके दूसरे फ़ोन पर कॉपी करता है।'])
    ]
  };

  /* ---------- state ---------- */
  var st = { lang: 'en', picks: {}, order: [] };      // picks: id -> option index
  var qIndex = function (id) { return { lang: 1, keeper: 2, shop: 3, rcpt: 4, dues: 5, duesA: 5, list: 6, s7: 7, s8: 8, s9: 9, s10: 10 }[id]; };
  var tx = function (a) { return a[st.lang === 'hi' ? 1 : 0]; };
  var ui = function () { return UI[st.lang]; };

  function sequence() {
    var seq = ['lang', 'keeper', 'shop', 'rcpt', 'dues'];
    if (st.picks.dues === 0) seq.push('duesA');
    seq.push('list', 's7', 's8', 's9', 's10');
    return seq;
  }
  function getQ(id) {
    if (id.charAt(0) === 's' && id !== 'shop') return SHOPQ[SHOPS[st.picks.shop][0]][+id.slice(1) - 7];
    return B[id];
  }
  function nextId() {
    var seq = sequence();
    for (var i = 0; i < seq.length; i++) if (st.picks[seq[i]] === undefined) return seq[i];
    return null;
  }

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function link(cls, href, text, ext) {
    var a = el('a', cls, text); a.href = href;
    if (ext) a.rel = 'noopener';
    return a;
  }
  function clear() { while (root.firstChild) root.removeChild(root.firstChild); }
  function focusHead(h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: false }); } catch (e) { h.focus(); } }

  /* ---------- screens ---------- */
  function showQ(id) {
    var q = getQ(id), n = qIndex(id), done = st.order.length;
    clear();
    var card = el('section', 'qz-card');
    card.setAttribute('aria-live', 'polite');
    var meta = el('p', 'qz-meta', id === 'lang' ? 'ShopMate · Free shop quiz / फ़्री शॉप क्विज़' : ui().qn.replace('{n}', n));
    card.appendChild(meta);
    var bar = el('div', 'qz-bar'); var fill = el('span'); fill.style.width = Math.round(((id === 'lang' ? 0 : n - 1) / 10) * 100) + '%';
    bar.appendChild(fill); card.appendChild(bar);
    var h = el('h2', 'qz-q', id === 'lang' ? 'Choose your language / अपनी भाषा चुनिए' : tx(q.t));
    card.appendChild(h);
    var list = el('div', 'qz-opts');
    q.o.forEach(function (o, i) {
      var b = el('button', 'qz-opt', id === 'shop' ? o[st.lang === 'hi' ? 1 : 0] : (id === 'lang' ? o[0] : tx(o)));
      b.type = 'button';
      b.addEventListener('click', function () { choose(id, i); });
      list.appendChild(b);
    });
    card.appendChild(list);
    if (done > 0) {
      var back = el('button', 'qz-back', id === 'lang' ? 'Back' : ui().back);
      back.type = 'button'; back.addEventListener('click', goBack); card.appendChild(back);
    }
    root.appendChild(card);
    focusHead(h);
  }

  function choose(id, i) {
    if (id === 'lang') st.lang = i === 1 ? 'hi' : 'en';
    st.picks[id] = i; st.order.push(id);
    if (id === 'keeper' && i === 1) { return showLeave(); }
    var nid = nextId();
    if (nid) showQ(nid); else showResult();
  }
  function goBack() {
    var last = st.order.pop();
    if (last === undefined) return;
    delete st.picks[last];
    if (last === 'dues') delete st.picks.duesA;
    if (last === 'shop') ['s7', 's8', 's9', 's10'].forEach(function (k) { delete st.picks[k]; });
    showQ(nextId());
  }
  function restart() { st = { lang: st.lang, picks: {}, order: [] }; showQ('lang'); }

  function showLeave() {
    clear();
    var card = el('section', 'qz-card');
    var h = el('h2', 'qz-q', ui().leaveT); card.appendChild(h);
    card.appendChild(el('p', 'qz-p', ui().leaveP));
    var row = el('p', 'qz-ctas');
    row.appendChild(link('btn', '/', ui().leaveA));
    row.appendChild(link('btn ghost', '/help', ui().leaveB));
    card.appendChild(row);
    var b = el('button', 'qz-back', ui().again); b.type = 'button'; b.addEventListener('click', restart); card.appendChild(b);
    root.appendChild(card); focusHead(h);
  }

  function points() {
    var rows = [];
    function add(id, p) { rows.push({ id: id, p: p }); }
    var seq = sequence();
    seq.forEach(function (id) {
      if (id === 'lang' || id === 'keeper' || id === 'shop' || id === 'duesA') return;
      if (id === 'dues') {
        if (st.picks.dues === 1) add('dues', 2);
        return;
      }
      add(id, getQ(id).o[st.picks[id]][2]);
    });
    if (st.picks.dues === 0) add('duesA', B.duesA.o[st.picks.duesA][2]);
    return rows;
  }

  function showResult() {
    clear();
    var rows = points(), raw = 0, max = rows.length * 2;
    rows.forEach(function (r) { raw += r.p; });
    var score = Math.round(raw / max * 20);
    var band = score < 8 ? 0 : score < 14 ? 1 : 2;
    var shop = SHOPS[st.picks.shop];
    var card = el('section', 'qz-card');
    var h = el('h2', 'qz-q', ui().resT); card.appendChild(h);

    var NS = 'http://www.w3.org/2000/svg';
    var wrap = el('div', 'qz-score qz-b' + band);
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 140 140'); svg.setAttribute('width', '140'); svg.setAttribute('height', '140'); svg.setAttribute('aria-hidden', 'true');
    var c1 = document.createElementNS(NS, 'circle'); c1.setAttribute('cx', '70'); c1.setAttribute('cy', '70'); c1.setAttribute('r', '58'); c1.setAttribute('class', 'qz-ring0');
    var C = 2 * Math.PI * 58;
    var c2 = document.createElementNS(NS, 'circle'); c2.setAttribute('cx', '70'); c2.setAttribute('cy', '70'); c2.setAttribute('r', '58'); c2.setAttribute('class', 'qz-ring1');
    c2.setAttribute('stroke-dasharray', C.toFixed(1)); c2.setAttribute('stroke-dashoffset', (C * (1 - score / 20)).toFixed(1)); c2.setAttribute('transform', 'rotate(-90 70 70)');
    svg.appendChild(c1); svg.appendChild(c2); wrap.appendChild(svg);
    var num = el('div', 'qz-num'); num.appendChild(el('strong', null, String(score))); num.appendChild(el('span', null, ui().outOf)); wrap.appendChild(num);
    card.appendChild(wrap);
    card.appendChild(el('p', 'qz-band', ui().band[band]));
    card.appendChild(el('p', 'qz-note', ui().note));

    var weak = rows.filter(function (r) { return r.p < 2; });
    var good = rows.length - weak.length;
    card.appendChild(el('h3', 'qz-h3', ui().tipsT));
    if (!weak.length) card.appendChild(el('p', 'qz-p', ui().none));
    else {
      var ul = el('div', 'qz-tips');
      weak.forEach(function (r) {
        var q = getQ(r.id), t = el('div', 'qz-tip');
        t.appendChild(el('p', 'qz-tq', tx(q.t)));
        t.appendChild(el('p', 'qz-tt', tx(q.tip)));
        ul.appendChild(t);
      });
      card.appendChild(ul);
    }
    card.appendChild(el('p', 'qz-note', ui().good.replace('{n}', good)));
    if (shop[0] === 'medical') card.appendChild(el('p', 'qz-note', ui().med));

    var cta = el('div', 'qz-cta');
    cta.appendChild(link('btn qz-big', '/pricing?from=quiz&shop=' + shop[0], ui().fix));
    cta.appendChild(el('p', 'qz-note', ui().fixNote));
    var row = el('p', 'qz-ctas');
    row.appendChild(link('btn ghost', shop[3], ui().more));
    row.appendChild(link('btn ghost', 'https://wa.me/919161031751?text=' + encodeURIComponent('Hi, I took the ShopMate shop quiz and scored ' + score + '/20'), ui().wa, true));
    cta.appendChild(row);
    card.appendChild(cta);
    var again = el('button', 'qz-back', ui().retake); again.type = 'button'; again.addEventListener('click', restart); card.appendChild(again);
    root.appendChild(card); focusHead(h);
  }

  showQ('lang');
})();
