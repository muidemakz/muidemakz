// Sample UI fixtures aligned with docs/CHAT_CAPABILITY_INVENTORY.md.
export const scenarios = [
  {
    "id": "W01",
    "prompt": "Buy ₦100 airtime for me",
    "status": "Valid",
    "detail": "Prefill a purchase card. Confirm the number, network, amount and total through the existing review and approval.",
    "reply": "I’ve prepared ₦100 airtime for your saved number.",
    "actions": [
      "Review purchase"
    ]
  },
  {
    "id": "W02",
    "prompt": "Buy data for my sister",
    "status": "Valid",
    "detail": "Ask for the missing recipient or network, then show available plans and review.",
    "reply": "Which number should receive the bundle?",
    "actions": [
      "Choose a number"
    ]
  },
  {
    "id": "W03",
    "prompt": "Buy a voice bundle",
    "status": "Valid",
    "detail": "Show available plans and conditions before review.",
    "reply": "I found a 30 minute voice bundle for ₦300.",
    "actions": [
      "Compare plans"
    ]
  },
  {
    "id": "W04",
    "prompt": "Buy airtime, data and a voice bundle",
    "status": "Valid",
    "detail": "Queue separate cards and approvals. Cancelling one leaves the others available.",
    "reply": "I’ve queued airtime, data and voice for separate reviews.",
    "actions": [
      "Review first purchase"
    ]
  },
  {
    "id": "W05",
    "prompt": "Pay my prepaid electricity or postpaid bill",
    "status": "Valid",
    "detail": "Ask for the distributor, billing type and identifier. Review before approval.",
    "reply": "Is this prepaid or postpaid?",
    "actions": [
      "Prepaid",
      "Postpaid"
    ],
    "follow": [
      "Choose a distributor and enter your meter number.",
      "Choose a distributor and enter your account number."
    ]
  },
  {
    "id": "W06",
    "prompt": "Send ₦5,000 to this account",
    "status": "Valid",
    "detail": "Confirm bank, account and recipient name through the existing transfer review.",
    "reply": "Enter the bank and account so I can confirm the recipient.",
    "actions": [
      "Review transfer"
    ]
  },
  {
    "id": "W07",
    "prompt": "Request ₦2,000 from someone",
    "status": "Update",
    "detail": "Check that wording reaches the money request flow reliably. Reuse the request form and show its receipt or pending state.",
    "reply": "Who should receive your ₦2,000 request?",
    "actions": [
      "Choose recipient"
    ]
  },
  {
    "id": "W08",
    "prompt": "What is my balance?",
    "status": "Valid",
    "detail": "Show the current demo balance. Honour balance visibility when rendering amounts. Verify that last behaviour in QA.",
    "reply": "Your sample balance is ₦73,910.68.",
    "actions": [
      "Toggle visibility"
    ]
  },
  {
    "id": "W09",
    "prompt": "How do I fund my wallet?",
    "status": "Update",
    "detail": "Preview funding options, then open the existing funding or account details sheet.",
    "reply": "You can transfer money to your wallet using your receiving details.",
    "actions": [
      "View funding details"
    ]
  },
  {
    "id": "W10",
    "prompt": "Show my transactions or receipt",
    "status": "Update",
    "detail": "Show a few matching records with status, date and amount. Open Transactions with the corresponding filters, or the receipt by reference.",
    "reply": "I found a successful ₦100 airtime payment and a pending transfer.",
    "actions": [
      "View receipt"
    ]
  },
  {
    "id": "W11",
    "prompt": "Get my statement for this month",
    "status": "Valid",
    "detail": "Use the existing period picker, statement preview and share flow.",
    "reply": "I’ve prepared a sample statement for this month.",
    "actions": [
      "Preview statement"
    ]
  },
  {
    "id": "W12",
    "prompt": "Check the payment I just made",
    "status": "Update",
    "detail": "Match a specific pending or uncertain transaction and offer its status check. Ask which payment when several match.",
    "reply": "Your ₦2,000 transfer is still pending.",
    "actions": [
      "Check status"
    ]
  },
  {
    "id": "W13",
    "prompt": "Change my airtime amount or continue a purchase",
    "status": "Valid",
    "detail": "Reopen the pending card, invalidate an old quote after edits and require review again.",
    "reply": "I found your ₦100 MTN airtime draft.",
    "actions": [
      "Edit purchase"
    ]
  },
  {
    "id": "W14",
    "prompt": "Show my saved recipients",
    "status": "Update",
    "detail": "Open the relevant transfer or service recipient picker. Keep the saved recipient action in its existing form.",
    "reply": "Do you need saved bank accounts or bill recipients?",
    "actions": [
      "Choose saved recipient"
    ]
  },
  {
    "id": "W15",
    "prompt": "Pay for DStv, top up a betting wallet or buy a gift card",
    "status": "Explain",
    "detail": "Identify the service and show its current availability. The prototype does not process these payments.",
    "reply": "TV, betting and gift card payments are currently unavailable in this preview.",
    "actions": [
      "View available services"
    ]
  },
  {
    "id": "W16",
    "prompt": "Save money, invest, borrow, buy or sell crypto",
    "status": "Explain",
    "detail": "Show the corresponding availability or the existing Other page.",
    "reply": "Savings, investments, loans and crypto are planned services.",
    "actions": [
      "Explore services"
    ]
  },
  {
    "id": "W17",
    "prompt": "Withdraw my shop earnings",
    "status": "Explain",
    "detail": "Open earnings and distinguish on hold from eligible. Actual withdrawals are unavailable in the preview.",
    "reply": "You have ₦8,000 eligible and ₦4,500 on hold.",
    "actions": [
      "View earnings"
    ]
  },
  {
    "id": "A01",
    "prompt": "How can I earn with Aksistant?",
    "status": "Update",
    "detail": "Show Reseller and Vendor options and what each role can do. Open the existing role choice or checklist.",
    "reply": "Choose Reseller to sell products or Vendor to supply them.",
    "actions": [
      "Reseller",
      "Vendor"
    ],
    "follow": [
      "Resellers choose products from Catalogue and sell them through My Shop.",
      "Vendors publish listings and fulfil orders."
    ]
  },
  {
    "id": "A02",
    "prompt": "Continue reseller setup",
    "status": "Update",
    "detail": "Preview the checklist and resume the first incomplete step. Verified information stays read only.",
    "reply": "Your personal verification is complete. The reseller agreement is next.",
    "actions": [
      "Review checklist"
    ]
  },
  {
    "id": "A03",
    "prompt": "Register my business as a vendor",
    "status": "Update",
    "detail": "Open the vendor checklist and resume verification, business details or the agreement.",
    "reply": "Choose your business type to see the vendor checks.",
    "actions": [
      "Start business verification"
    ]
  },
  {
    "id": "A04",
    "prompt": "Verify my account or show my tier",
    "status": "Update",
    "detail": "Show the current tier and open the appropriate verification page. Collect evidence in that flow.",
    "reply": "Tier 1 is complete. Tier 2 identity verification is next.",
    "actions": [
      "Start next tier"
    ]
  },
  {
    "id": "A05",
    "prompt": "Switch to my vendor shop",
    "status": "Update",
    "detail": "Identify the approved role and use the existing role switch. When both roles apply, ask which view the user wants.",
    "reply": "You have access to both roles. Which shop should I open?",
    "actions": [
      "Vendor",
      "Reseller"
    ],
    "follow": [
      "The vendor view opens your own listings and stock.",
      "The reseller view opens your saved products and Campaigns."
    ]
  },
  {
    "id": "A06",
    "prompt": "Change my profile, email or photo",
    "status": "Update",
    "detail": "Open the existing Profile edit destination and email verification where applicable.",
    "reply": "Which detail would you like to update?",
    "actions": [
      "Choose email"
    ]
  },
  {
    "id": "A07",
    "prompt": "Manage my PIN, passcode, privacy or notifications",
    "status": "Update",
    "detail": "Open the existing protected settings. Never ask the user to paste credentials into chat.",
    "reply": "Choose security, privacy or notifications.",
    "actions": [
      "Open protected settings"
    ]
  },
  {
    "id": "A08",
    "prompt": "Claim my reward or check Smart Earn credits",
    "status": "Update",
    "detail": "Show the current reward or credit state and open the existing claim or credit UI. Apply the same limits as the app.",
    "reply": "You have five Smart Earn credits in this example.",
    "actions": [
      "View credit details"
    ]
  },
  {
    "id": "A09",
    "prompt": "Get account help",
    "status": "Update",
    "detail": "Open Help and support. Explain which support options exist in the prototype.",
    "reply": "Is your question about your account or a specific order?",
    "actions": [
      "Choose support topic"
    ]
  },
  {
    "id": "R01",
    "prompt": "Show my shop or share it",
    "status": "Update",
    "detail": "Show product count and a few products. Open My Shop or the existing share sheet.",
    "reply": "Your sample shop has two products.",
    "actions": [
      "Preview My Shop"
    ]
  },
  {
    "id": "R02",
    "prompt": "Find products I can resell",
    "status": "Update",
    "detail": "Open or preview Catalogue. If categories are missing, open the category picker and resume the request after selection.",
    "reply": "What kind of products would you like to resell?",
    "actions": [
      "Choose category"
    ]
  },
  {
    "id": "R03",
    "prompt": "Show profit sharing products",
    "status": "Update",
    "detail": "Distinguish Catalogue offers from eligible products already in My Shop. Show a useful empty state for each.",
    "reply": "Should I look in Catalogue or check eligibility in My Shop?",
    "actions": [
      "View eligible products"
    ]
  },
  {
    "id": "R04",
    "prompt": "Add this product to my shop",
    "status": "Update",
    "detail": "Open product details and the existing price and earnings sheet. Save only after confirmation.",
    "reply": "At a ₦3,000 shop price, your gross margin would be ₦500.",
    "actions": [
      "Review shop price"
    ]
  },
  {
    "id": "R05",
    "prompt": "Change my price or remove a product",
    "status": "Update",
    "detail": "Identify the right product and open the existing edit or removal confirmation.",
    "reply": "Do you want to edit the flask’s price or take it down?",
    "actions": [
      "Review changes"
    ]
  },
  {
    "id": "R06",
    "prompt": "Review a vendor update",
    "status": "Update",
    "detail": "Surface paused products and open the current terms. Resume sale only after acceptance.",
    "reply": "A vendor update has paused the flask in your shop.",
    "actions": [
      "Review new terms"
    ]
  },
  {
    "id": "R07",
    "prompt": "Start Smart Earn",
    "status": "Update",
    "detail": "List eligible My Shop products as selectable rows. Selecting a product opens the existing offer sheet with campaign price, duration and share. Continue to the fee and credits review. Start only after confirmation.",
    "reply": "Two products are eligible. Choose one to review its offer.",
    "actions": [
      "Vacuum flask · ₦5,000",
      "Dot grid notebook · ₦3,000"
    ],
    "follow": [
      "The flask offer runs for seven days at ₦5,000. Your starting share is ₦500 per unit before fees.",
      "The notebook offer runs for seven days at ₦3,000. Review the shared profit and percentage before accepting."
    ]
  },
  {
    "id": "R08",
    "prompt": "Start campaigns for these two products",
    "status": "Update",
    "detail": "Let the reseller compare both offers. Explain the current one active campaign limit and ask them to choose one before starting.",
    "reply": "You can compare both offers, then choose one active campaign.",
    "actions": [
      "Vacuum flask · 20% starting share",
      "Notebook · Up to 25%"
    ],
    "follow": [
      "The flask starts at 20% of shared profit.",
      "The notebook can reach 25% when you meet its sales target."
    ]
  },
  {
    "id": "R09",
    "prompt": "Show my campaign, eligible offers or past campaigns",
    "status": "Update",
    "detail": "Show active campaign status, available products or history. Open the matching tab or campaign detail.",
    "reply": "Your flask campaign has four days left.",
    "actions": [
      "View active campaign"
    ]
  },
  {
    "id": "R10",
    "prompt": "Pause, resume or cancel my campaign",
    "status": "Update",
    "detail": "Open the existing manage campaign sheet for the exact campaign. Check its current status and confirm changes.",
    "reply": "Your flask campaign is active. What would you like to change?",
    "actions": [
      "Review campaign changes"
    ]
  },
  {
    "id": "R11",
    "prompt": "Share my campaign or create a product video",
    "status": "Update",
    "detail": "Open campaign share or UGC Studio. Explain the available preview tools and any missing asset history.",
    "reply": "You can share the offer link or create a product video.",
    "actions": [
      "Preview UGC Studio"
    ]
  },
  {
    "id": "R12",
    "prompt": "Show my Smart Earn sales for the past month",
    "status": "Update",
    "detail": "Filter the signed in reseller's own orders to Smart Earn and the rolling month in Lagos time. Show orders, units and net earnings with the exact date range. Open a report with the same scope.",
    "reply": "Last month’s sample Smart Earn report has three orders, 28 units and ₦10,500 net earnings.",
    "actions": [
      "View monthly report"
    ]
  },
  {
    "id": "R13",
    "prompt": "Show sales this month or what I earned by product",
    "status": "Update",
    "detail": "Treat this month as month to date. Show product earnings, held and eligible values as available. Keep buyer totals and reseller earnings clearly labelled.",
    "reply": "This month’s sample earnings are ₦8,000 from flasks and ₦2,000 from notebooks.",
    "actions": [
      "View product earnings"
    ]
  },
  {
    "id": "V01",
    "prompt": "Show my inventory",
    "status": "Update",
    "detail": "Preview matching listings and stock with Published or Unpublished labels. Open Inventory with the matching filter.",
    "reply": "The flask is published with 12 in stock. The notebook is unpublished.",
    "actions": [
      "View inventory"
    ]
  },
  {
    "id": "V02",
    "prompt": "Add a listing",
    "status": "Update",
    "detail": "Approved vendors get the existing physical or digital choice. A reseller or a user without vendor access gets a Start vendor setup action. An in progress vendor gets Continue vendor setup.",
    "reply": "Add a listing requires vendor access. You can start vendor setup from here.",
    "actions": [
      "Start vendor setup"
    ]
  },
  {
    "id": "V03",
    "prompt": "Continue my draft, edit this listing or change its stock",
    "status": "Update",
    "detail": "Show matching drafts or listings when the name is ambiguous. Open the existing editor with the current values.",
    "reply": "I found a notebook draft and a published flask.",
    "actions": [
      "Open listing editor"
    ]
  },
  {
    "id": "V04",
    "prompt": "Publish or unpublish my listing",
    "status": "Update",
    "detail": "Open the listing or publication confirmation. Show missing setup or files and the impact on active offers.",
    "reply": "Delivery coverage is required before you can publish the flask.",
    "actions": [
      "Set up delivery"
    ]
  },
  {
    "id": "V05",
    "prompt": "Turn on profit sharing",
    "status": "Update",
    "detail": "Open the vendor offer editor and explain the campaign price, shared amount and split before confirmation.",
    "reply": "From ₦2,500 shared profit, you keep ₦2,000 and the reseller receives ₦500 before fees.",
    "actions": [
      "Review profit sharing"
    ]
  },
  {
    "id": "V06",
    "prompt": "Set my Lagos delivery rates",
    "status": "Update",
    "detail": "Open Locations and delivery or the relevant rate editor. Use the existing state and region picker.",
    "reply": "Which part of Lagos will the rate cover?",
    "actions": [
      "Choose Lagos area"
    ]
  },
  {
    "id": "V07",
    "prompt": "Show my vendor sales and delivery fees",
    "status": "Update",
    "detail": "Show vendor item proceeds with delivery and reversals separately. Include Smart Earn with its own contribution. Do not expose reseller retail prices to vendors.",
    "reply": "Product proceeds are ₦22,000. Delivery is ₦500 separately.",
    "actions": [
      "View reconciliation"
    ]
  },
  {
    "id": "V08",
    "prompt": "Share my vendor shop or manage my business",
    "status": "Update",
    "detail": "Open the matching share or business destination for the approved vendor.",
    "reply": "Do you need your storefront link or Manage business?",
    "actions": [
      "View shop link"
    ]
  },
  {
    "id": "V09",
    "prompt": "Connect my store or import stock",
    "status": "Explain",
    "detail": "After vendor verification and agreement acceptance, go to My Shop, then Inventory and Connections. The signed-in app has CSV import and sample store recovery.",
    "reply": "Complete vendor setup to import a CSV or open the Connections sample in Inventory.",
    "actions": [
      "See vendor setup requirements"
    ]
  },
  {
    "id": "O01",
    "prompt": "Show orders today, this month or from Smart Earn",
    "status": "Update",
    "detail": "Show matching orders with status and role appropriate amounts. Open Orders with the same date and source filters.",
    "reply": "I found two matching Smart Earn orders.",
    "actions": [
      "View matching orders"
    ]
  },
  {
    "id": "O02",
    "prompt": "Track this order",
    "status": "Update",
    "detail": "Match an authorized order or open buyer tracking with the receipt credential. Ask which order when several match.",
    "reply": "I found two orders. Which should I track?",
    "actions": [
      "#SAMPLE101 · Vacuum flask",
      "#SAMPLE102 · Notebook"
    ],
    "follow": [
      "The flask order was delivered. The receipt shows its latest update.",
      "The notebook order is awaiting dispatch."
    ]
  },
  {
    "id": "O03",
    "prompt": "Mark this order in transit or delivered",
    "status": "Update",
    "detail": "Vendor only. Open the existing status sheet. Confirm the order, allowed transition and optional location.",
    "reply": "Order #SAMPLE102 is awaiting dispatch. Review the move to In transit.",
    "actions": [
      "Review dispatch"
    ]
  },
  {
    "id": "O04",
    "prompt": "Review or decide a return",
    "status": "Update",
    "detail": "Vendor only for decisions. Open the appropriate return screen. Show the buyer full refund and vendor reversal only in their respective contexts.",
    "reply": "Order #SAMPLE101 has an open return request for the whole order.",
    "actions": [
      "Review return"
    ]
  },
  {
    "id": "O05",
    "prompt": "Return my order, get help or download my purchase",
    "status": "Update",
    "detail": "Open the associated buyer receipt flow. Returns cover the whole order during the allowed window. Offer order support when the return window closes, and use the authorized download for digital purchases.",
    "reply": "Which receipt do you need help with?",
    "actions": [
      "Choose purchase"
    ]
  },
  {
    "id": "O06",
    "prompt": "Show orders I bought",
    "status": "Valid",
    "detail": "List recent receipts saved in this browser and open Bought orders. Keep purchases separate from Sold orders and sales analytics.",
    "reply": "I found two receipts saved in this browser.",
    "actions": [
      "View Bought orders"
    ]
  },
  {
    "id": "B01",
    "prompt": "I want to buy rice",
    "status": "New",
    "detail": "Ask for delivery state and area if missing. Ask about size or budget only when it helps narrow results. Search published consumer offers, including reseller offers.",
    "reply": "Where would you like the rice delivered?",
    "actions": [
      "Eti Osa, Lagos",
      "Ikeja, Lagos"
    ],
    "follow": [
      "I’ll look for individual rice offers that deliver to Eti Osa.",
      "I’ll look for individual rice offers that deliver to Ikeja."
    ]
  },
  {
    "id": "B02",
    "prompt": "Show the cheapest 5 kg rice that delivers to Eti Osa",
    "status": "New",
    "detail": "Show individual offers with product and pack size, shop name, price, availability and delivery fee where known. Make price comparisons explicit about delivery.",
    "reply": "Two 5 kg offers deliver to Eti Osa. Both cost ₦9,500 including delivery.",
    "actions": [
      "Shop A · ₦9,000 + ₦500 delivery",
      "Shop B · ₦9,300 + ₦200 delivery"
    ],
    "follow": [
      "Shop A has four packs available. The subtotal for one pack is ₦9,000.",
      "Shop B has two packs available. The subtotal for one pack is ₦9,300."
    ]
  },
  {
    "id": "B03",
    "prompt": "View that rice or add two to my cart",
    "status": "New",
    "detail": "Resolve the exact offer, open buyer product details and use the existing quantity and stock rules. Reuse the cart and preserve it across chat and product detail.",
    "reply": "The 5 kg rice from Shop A has four packs available.",
    "actions": [
      "Add two to sample cart"
    ]
  },
  {
    "id": "B04",
    "prompt": "Show my cart, remove this or change the quantity",
    "status": "New",
    "detail": "Show items, quantities and subtotal. Reuse the same cart source of truth as checkout. Explain one vendor per order, digital checkout and Smart Earn checkout restrictions as soon as they apply.",
    "reply": "Your sample cart has two packs of rice for ₦18,000 before delivery.",
    "actions": [
      "Update quantity"
    ]
  },
  {
    "id": "B05",
    "prompt": "Check out or pay for this cart",
    "status": "New",
    "detail": "Open the existing checkout review with current stock, prices, delivery and contact details. Require explicit payment confirmation there. If terms change, return to review.",
    "reply": "Review ₦9,000 for rice and ₦500 for delivery.",
    "actions": [
      "Review checkout"
    ]
  },
  {
    "id": "B06",
    "prompt": "My payment stalled or where is my receipt?",
    "status": "New",
    "detail": "Resume the same payment attempt and open its receipt when confirmed. Never create a new payment just because the request was repeated.",
    "reply": "The original payment is still pending under SAMPLE-PAY-001.",
    "actions": [
      "Check original attempt"
    ]
  },
  {
    "id": "X01",
    "prompt": "Enter or paste a recipient phone number",
    "status": "Valid",
    "detail": "Accept local and formatted international Nigerian numbers. Confirm the normalized recipient, and ask which number when two appear. Keep clipboard reading user initiated.",
    "reply": "I found a number ending 0204. Is that the right recipient?",
    "actions": [
      "Confirm number"
    ]
  },
  {
    "id": "X02",
    "prompt": "Use a name or a phone contact",
    "status": "Update",
    "detail": "Exact sample contacts can prefill a draft. Unknown or ambiguous names should prompt for a number or a deliberate choice. A future device picker should request only the selected contact fields, with manual entry available after cancellation or denial.",
    "reply": "I found two contacts named Ada. Which one did you mean?",
    "actions": [
      "Ada Okafor · Ending 0204",
      "Ada O. · Ending 1234"
    ],
    "follow": [
      "Ada Okafor’s number ending 0204 is selected.",
      "Ada O.’s number ending 1234 is selected."
    ]
  },
  {
    "id": "X03",
    "prompt": "Approve with a fingerprint or face",
    "status": "Explain",
    "detail": "Use the protected device flow when it becomes available. Keep a PIN or other accessible recovery path for unsupported devices and cancellation. Keep identity evidence separate from payment approval.",
    "reply": "Device verification is unavailable in this sample. You can use your payment PIN.",
    "actions": [
      "Use PIN fallback"
    ]
  },
  {
    "id": "X04",
    "prompt": "Dictate a request or lose microphone access",
    "status": "Valid",
    "detail": "Show the transcript, require review before a transaction, keep typing available, and ignore late speech after cancellation.",
    "reply": "I heard “Buy ₦100 airtime for me.” Check the transcript before using it.",
    "actions": [
      "Confirm transcript"
    ]
  },
  {
    "id": "X05",
    "prompt": "Why are my earnings on hold?",
    "status": "Update",
    "detail": "Show the order, held amount, applicable return deadline, and effect of an open dispute. Open the relevant order or earnings screen.",
    "reply": "₦4,500 is on hold while the order is inside its return window.",
    "actions": [
      "View hold details"
    ]
  },
  {
    "id": "X06",
    "prompt": "Has escrow released or has my payout arrived?",
    "status": "Explain",
    "detail": "Separate held, eligible, payout pending, paid and failed. Only confirmed provider events can create a paid status.",
    "reply": "Escrow has released in this example. The payout is still pending.",
    "actions": [
      "View payout status"
    ]
  },
  {
    "id": "N01",
    "prompt": "Open an Order received card",
    "status": "Valid",
    "reply": "Your sample vacuum flask order is awaiting dispatch.",
    "actions": [
      "View order"
    ],
    "detail": "Order #SAMPLE102 · Vacuum flask × 2 · Awaiting dispatch"
  },
  {
    "id": "N02",
    "prompt": "Open a Money received card",
    "status": "Update",
    "reply": "You received ₦5,000 from Ada in this example.",
    "actions": [
      "View receipt"
    ],
    "detail": "Reference SAMPLE5000 · ₦5,000 credited · Successful"
  },
  {
    "id": "N03",
    "prompt": "Open a Return request card",
    "status": "Valid",
    "reply": "A buyer has requested a return for order #SAMPLE101.",
    "actions": [
      "View order"
    ],
    "detail": "Vacuum flask · Damaged item · Awaiting decision"
  },
  {
    "id": "N04",
    "prompt": "Open the Add your email card",
    "status": "Update",
    "reply": "Add and verify an email address to use it to sign in.",
    "actions": [
      "Add email"
    ],
    "detail": "The app opens the protected email form. The verification code belongs in that form."
  }
];
