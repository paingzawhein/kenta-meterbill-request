/* ==========================================================================
   ARCADIA DISPATCH OPERATOR LEDGER - BURMESE STATE & INTERACTIONS
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  
  // ── PROJECTS / SITES DATABASE ──
  // `name_my` is the Burmese village name. New column for future records.
  const projects = [
    { code: "KCG", name_my: "ကွမ်းခြံကြီး" },
    { code: "LTG", name_my: "လူတော်ကြီး" },
    { code: "KB",  name_my: "ကန်ဘက်" },
    { code: "AHP", name_my: "အထက်ပြွန်" }
  ];

  // Pick which site this operator is signed in to. Default = first.
  const activeProjectCode = "KCG";
  const currentProject = projects.find(p => p.code === activeProjectCode) || projects[0];
  
  const mockCustomers = [
    { id: "c1", name: "ဦးကွမ်းခြံကြီး", code: "HTD-001", phone: "09-452187314" },
    { id: "c2", name: "ဦးလူတော်ကြီး", code: "HTD-002", phone: "09-254189332" },
    { id: "c3", name: "ဒေါ်မြဝင်း", code: "HTD-003", phone: "09-775124156" },
    { id: "c4", name: "ဦးလှမောင်", code: "HTD-005", phone: "09-450125698" },
    { id: "c5", name: "ဒေါ်ခင်သန်း", code: "HTD-008", phone: "09-968541235" },
    { id: "c6", name: "ကိုနေမျိုး", code: "HTD-012", phone: "09-250148769" },
    { id: "c7", name: "မအေးအေးသန်း", code: "HTD-015", phone: "09-445896321" },
    { id: "c8", name: "ဦးဘရွှေ", code: "HTD-018", phone: "09-789512365" },
    { id: "c9", name: "ဦးမင်းအောင်", code: "HTD-022", phone: "09-250145896" },
    { id: "c10", name: "ဒေါ်လှကြည်", code: "HTD-026", phone: "09-450123589" }
  ];

  // Map Burmese numerals to English digits for logic
  const myanmarToEnglishMap = {
    "၀": "0", "၁": "1", "၂": "2", "၃": "3", "၄": "4",
    "၅": "5", "၆": "6", "၇": "7", "၈": "8", "၉": "9"
  };

  const englishToMyanmarMap = {
    "0": "၀", "1": "၁", "2": "၂", "3": "၃", "4": "၄",
    "5": "၅", "6": "၆", "7": "၇", "8": "၈", "9": "၉"
  };

  const convertToEnglishDigits = (str) => {
    return str.split("").map(char => myanmarToEnglishMap[char] || char).join("");
  };

  const convertToMyanmarDigits = (str) => {
    return str.split("").map(char => englishToMyanmarMap[char] || char).join("");
  };

  // ── STATE VARIABLES ──
  let selectedCustomer = null;
  let billAmount = 0; // English number
  let submittedBills = [];
  let isSubmitting = false;

  // ── DOM ELEMENTS ──
  const villageNameEl = document.getElementById("village-name");
  
  // Amount Inputs
  const billAmountInput = document.getElementById("bill-amount");
  const amountHintEl = document.getElementById("amount-hint");
  const presetChips = document.querySelectorAll(".preset-chip");
  
  // Customer Search & Selection
  const searchContainer = document.getElementById("search-container");
  const customerSearchInput = document.getElementById("customer-search");
  const searchResultsEl = document.getElementById("search-results");
  const searchEmptyMsg = document.getElementById("search-empty-msg");
  
  const selectedCustomerCard = document.getElementById("selected-customer-card");
  const custInitialEl = document.getElementById("cust-initial");
  const custNameEl = document.getElementById("cust-name");
  const custCodeEl = document.getElementById("cust-code");
  const custPhoneEl = document.getElementById("cust-phone");
  const btnChangeCustomer = document.getElementById("btn-change-customer");
  
  // No FOC Elements
  
  // Submit Action
  const btnSubmitBill = document.getElementById("btn-submit-bill");
  const stampTextEl = document.getElementById("stamp-text");
  const stampAmountEl = document.getElementById("stamp-amount");
  const feedbackMsgEl = document.getElementById("feedback-msg");
  
  // Ledger Register
  const tallyCardEl = document.getElementById("tally-card");
  const totalCollectedVal = document.getElementById("total-collected-val");
  const totalCountVal = document.getElementById("total-count-val");
  const ledgerEmptyEl = document.getElementById("ledger-empty");
  const ledgerListEl = document.getElementById("ledger-list");
  const ledgerDateEl = document.getElementById("ledger-date");

  // ── DATE DYNAMIC FORMATTER (BURMESE) ──
  const myanmarDays = ["တနင်္ဂနွေနေ့", "တနင်္လာနေ့", "အင်္ဂါနေ့", "ဗုဒ္ဓဟူးနေ့", "ကြာသပတေးနေ့", "သောကြာနေ့", "စနေနေ့"];
  const myanmarMonths = ["ဇန်နဝါရီ", "ဖေဖော်ဝါရီ", "မတ်", "ဧပြီ", "မေ", "ဇွန်", "ဇူလိုင်", "သြဂုတ်", "စက်တင်ဘာ", "အောက်တိုဘာ", "နိုဝင်ဘာ", "ဒီဇင်ဘာ"];
  
  const dateObj = new Date();
  const dayName = myanmarDays[dateObj.getDay()];
  const dateNum = convertToMyanmarDigits(String(dateObj.getDate()));
  const monthName = myanmarMonths[dateObj.getMonth()];
  const yearNum = convertToMyanmarDigits(String(dateObj.getFullYear()));
  
  ledgerDateEl.textContent = `${dayName}၊ ${dateNum} ${monthName} ${yearNum}`;

  // Set Project Name — show Burmese name + site code
  setTimeout(() => {
    villageNameEl.textContent = `${currentProject.name_my} (${currentProject.code})`;
  }, 300);

  // ── FORMAT FUNCTIONS ──
  const formatCurrency = (val) => {
    // Return standard formatted digits like "10,000" but in Burmese
    const engFormatted = Number(val || 0).toLocaleString("en-US");
    return convertToMyanmarDigits(engFormatted);
  };

  // ── UPDATE UI STATE ──
  const checkFormValidity = () => {
    const isValid = selectedCustomer && billAmount > 0 && !isSubmitting;
    btnSubmitBill.disabled = !isValid;
    
    if (isSubmitting) {
      stampTextEl.textContent = "တင်သွင်းနေပါသည်...";
      stampAmountEl.textContent = "";
    } else {
      stampTextEl.textContent = "ငွေတောင်းခံလွှာ တင်သွင်းမည်";
      if (billAmount > 0) {
        stampAmountEl.textContent = `${formatCurrency(billAmount)} ကျပ်`;
      } else {
        stampAmountEl.textContent = "";
      }
    }
  };

  const selectCustomer = (customer) => {
    selectedCustomer = customer;
    
    // Set UI values
    custNameEl.textContent = customer.name;
    custCodeEl.textContent = customer.code;
    custPhoneEl.textContent = customer.phone || "ဖုန်းနံပါတ်မရှိပါ";
    
    // Set initial (taking first letters/word)
    custInitialEl.textContent = customer.name.slice(0, 3);
    
    // Toggle layouts
    searchContainer.classList.add("hidden");
    selectedCustomerCard.classList.remove("hidden");
    
    hideFeedback();
    checkFormValidity();
  };

  const deselectCustomer = () => {
    selectedCustomer = null;
    customerSearchInput.value = "";
    searchResultsEl.classList.add("hidden");
    searchEmptyMsg.classList.add("hidden");
    
    selectedCustomerCard.classList.add("hidden");
    searchContainer.classList.remove("hidden");
    
    checkFormValidity();
  };

  const updateAmount = (val) => {
    billAmount = val;
    billAmountInput.value = val > 0 ? formatCurrency(val) : "";
    
    if (val > 0) {
      amountHintEl.textContent = "ပြင်ဆင်ရန် နှိပ်ပါ";
    } else {
      amountHintEl.textContent = "ငွေပမာဏ ရိုက်ထည့်ရန် နှိပ်ပါ";
    }

    // Sync chips
    presetChips.forEach(chip => {
      const chipVal = parseInt(chip.getAttribute("data-val"));
      if (chipVal === val) {
        chip.classList.add("preset-chip--active");
      } else {
        chip.classList.remove("preset-chip--active");
      }
    });

    hideFeedback();
    checkFormValidity();
  };

  // FOC Toggle removed

  const showFeedback = (msg, type = "good") => {
    feedbackMsgEl.textContent = msg;
    feedbackMsgEl.className = `notebook-msg notebook-msg--${type}`;
    feedbackMsgEl.classList.remove("hidden");
  };

  const hideFeedback = () => {
    feedbackMsgEl.classList.add("hidden");
  };

  // ── EVENT LISTENERS ──

  // Bill Amount Input Handlers
  billAmountInput.addEventListener("input", (e) => {
    // Filter both Burmese and English numbers
    const cleanDigits = convertToEnglishDigits(e.target.value).replace(/[^\d]/g, "");
    const numericVal = parseInt(cleanDigits) || 0;
    updateAmount(numericVal);
  });

  // Preset Chips
  presetChips.forEach(chip => {
    chip.addEventListener("click", () => {
      const val = parseInt(chip.getAttribute("data-val"));
      updateAmount(val);
    });
  });

  // Autocomplete
  customerSearchInput.addEventListener("input", (e) => {
    const query = e.target.value.trim().toLowerCase();
    
    if (!query) {
      searchResultsEl.classList.add("hidden");
      searchEmptyMsg.classList.add("hidden");
      return;
    }

    // Search matches
    const matches = mockCustomers.filter(c => 
      c.name.toLowerCase().includes(query) || 
      c.code.toLowerCase().includes(query)
    );

    searchResultsEl.innerHTML = "";

    if (matches.length > 0) {
      searchEmptyMsg.classList.add("hidden");
      searchResultsEl.classList.remove("hidden");
      
      matches.slice(0, 5).forEach(customer => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-result-btn";
        
        const initial = customer.name.slice(0, 3);
        
        btn.innerHTML = `
          <div class="avatar-stamp" style="width: 2rem; height: 2rem; font-size: 0.8125rem;">
            <span>${initial}</span>
          </div>
          <div class="result-meta">
            <span class="result-name">${customer.name}</span>
            <span class="result-code">${customer.code}</span>
          </div>
        `;
        
        btn.addEventListener("click", () => {
          selectCustomer(customer);
        });
        
        li.appendChild(btn);
        searchResultsEl.appendChild(li);
      });
    } else {
      searchResultsEl.classList.add("hidden");
      searchEmptyMsg.classList.remove("hidden");
    }
  });

  // Click outside to hide dropdown
  document.addEventListener("click", (e) => {
    if (!customerSearchInput.contains(e.target) && !searchResultsEl.contains(e.target)) {
      searchResultsEl.classList.add("hidden");
    }
  });

  customerSearchInput.addEventListener("focus", () => {
    if (customerSearchInput.value.trim()) {
      searchResultsEl.classList.remove("hidden");
    }
  });

  btnChangeCustomer.addEventListener("click", deselectCustomer);

  // Submit Action
  btnSubmitBill.addEventListener("click", async () => {
    if (!selectedCustomer || billAmount === 0 || isSubmitting) return;

    isSubmitting = true;
    checkFormValidity();
    hideFeedback();

    try {
      // Simulate backend delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const newBill = {
        id: "b_" + Date.now(),
        name: selectedCustomer.name,
        code: selectedCustomer.code,
        amount: billAmount
      };

      submittedBills.unshift(newBill);
      updateLedgerUI();

      // Show Burmese success feedback
      const displayAmt = `${formatCurrency(billAmount)} ကျပ်`;
      showFeedback(`${selectedCustomer.name} ထံသို့ ${displayAmt} တင်သွင်းပြီးပါပြီ။`, "good");

      // Reset
      deselectCustomer();
      updateAmount(0);

    } catch (err) {
      showFeedback("မှတ်တမ်းတင်သွင်းမှု မအောင်မြင်ပါ။ နောက်မှ ထပ်မံကြိုးစားပါ။", "bad");
    } finally {
      isSubmitting = false;
      checkFormValidity();
    }
  });

  // ── UPDATE LEDGER VIEW ──
  const updateLedgerUI = () => {
    if (submittedBills.length === 0) {
      ledgerEmptyEl.classList.remove("hidden");
      ledgerListEl.classList.add("hidden");
      tallyCardEl.classList.add("hidden");
    } else {
      ledgerEmptyEl.classList.add("hidden");
      ledgerListEl.classList.remove("hidden");
      tallyCardEl.classList.remove("hidden");

      ledgerListEl.innerHTML = "";
      let totalMMK = 0;

      submittedBills.forEach(bill => {
        totalMMK += bill.amount;

        const li = document.createElement("li");
        li.className = "ledger-row";

        const initial = bill.name.slice(0, 3);
        const amtText = `${formatCurrency(bill.amount)} ကျပ်`;
        const amtClass = "ledger-amt";

        li.innerHTML = `
          <div class="ledger-cust-block">
            <div class="ledger-initial"><span>${initial}</span></div>
            <div class="ledger-cust-info">
              <span class="ledger-name">${bill.name}</span>
              <span class="ledger-code">${bill.code}</span>
            </div>
          </div>
          <span class="${amtClass}">${amtText}</span>
        `;

        ledgerListEl.appendChild(li);
      });

      // Update Tally Summary values
      totalCollectedVal.textContent = formatCurrency(totalMMK);
      const countMy = convertToMyanmarDigits(String(submittedBills.length));
      totalCountVal.textContent = `စာရင်းသွင်းပြီး - ${countMy} စောင်`;
    }
  };

  checkFormValidity();
});
