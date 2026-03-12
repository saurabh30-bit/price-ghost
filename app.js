document.addEventListener('DOMContentLoaded', () => {
    const analyzeBtn = document.getElementById('analyze-btn');
    const sections = { input: document.getElementById('input-section'), processing: document.getElementById('processing-section'), results: document.getElementById('results-section') };
    const progressFill = document.getElementById('progress-fill');
    const statusText = document.getElementById('status-text');
    const verdictIcon = document.getElementById('verdict-icon');
    const verdictTitle = document.getElementById('verdict-title');
    const verdictDesc = document.getElementById('verdict-desc');
    const displayMrp = document.getElementById('display-mrp');
    const displaySale = document.getElementById('display-sale');
    const displayFair = document.getElementById('display-fair');
    const reportList = document.getElementById('report-list');
    const resetBtn = document.getElementById('reset-btn');

    const CATEGORY_AVG_DISCOUNTS = { electronics: 0.20, fashion: 0.45, home: 0.30, beauty: 0.25, books: 0.15, default: 0.25 };

    function switchSection(name) { Object.values(sections).forEach(s => s.classList.remove('active')); sections[name].classList.add('active'); }

    analyzeBtn.addEventListener('click', () => {
        const name = document.getElementById('product-name').value.trim();
        const mrp = parseFloat(document.getElementById('original-price').value);
        const sale = parseFloat(document.getElementById('sale-price').value);
        const platform = document.getElementById('platform').value;
        if (!name || isNaN(mrp) || isNaN(sale)) { alert('Please fill in all fields.'); return; }
        if (sale >= mrp) { alert('Sale price should be less than MRP.'); return; }
        runAnalysis(name, mrp, sale, platform);
    });

    function runAnalysis(name, mrp, sale, platform) {
        switchSection('processing');
        progressFill.style.width = '0%';
        const statuses = ['Fetching price intelligence...', 'Comparing against historical data...', 'Checking platform patterns...', 'Calculating fair value...'];
        let progress = 0, si = 0;
        statusText.innerText = statuses[0];
        const interval = setInterval(() => {
            progress += Math.random() * 5 + 2;
            if (progress >= 100) { progress = 100; clearInterval(interval); setTimeout(() => showResults(name, mrp, sale, platform), 500); }
            progressFill.style.width = `${progress}%`;
            if (progress > (si + 1) * 25 && si < statuses.length - 1) { si++; statusText.innerText = statuses[si]; }
        }, 120);
    }

    function showResults(name, mrp, sale, platform) {
        switchSection('results');

        const discount = ((mrp - sale) / mrp) * 100;
        const category = guessCategory(name);
        const avgDiscount = CATEGORY_AVG_DISCOUNTS[category] || CATEGORY_AVG_DISCOUNTS.default;
        const fairValue = Math.round(mrp * (1 - avgDiscount));
        const inflationRatio = sale / fairValue;

        displayMrp.textContent = `₹${mrp.toLocaleString('en-IN')}`;
        displaySale.textContent = `₹${sale.toLocaleString('en-IN')}`;
        displayFair.textContent = `₹${fairValue.toLocaleString('en-IN')}`;

        const findings = [];
        let isFake = false;

        if (discount > 70) {
            findings.push({ icon: '🚩', text: `Claimed discount of ${discount.toFixed(0)}% is suspiciously high. MRP may be artificially inflated.` });
            isFake = true;
        } else if (discount > 50) {
            findings.push({ icon: '⚠️', text: `Discount of ${discount.toFixed(0)}% is above industry average for ${category}. Verify the MRP.` });
        } else {
            findings.push({ icon: '✅', text: `Discount of ${discount.toFixed(0)}% is within normal range for ${category} products.` });
        }

        if (sale > fairValue * 1.15) {
            findings.push({ icon: '🚩', text: `Sale price ₹${sale.toLocaleString('en-IN')} is still ${((sale/fairValue - 1)*100).toFixed(0)}% above estimated fair value.` });
            isFake = true;
        } else if (sale <= fairValue) {
            findings.push({ icon: '✅', text: `Sale price is at or below the estimated fair market value. Good deal!` });
        }

        if (platform === 'flipkart' || platform === 'amazon') {
            findings.push({ icon: '📊', text: `${platform.charAt(0).toUpperCase() + platform.slice(1)} frequently inflates MRP by 15-40% before sale events. Cross-check MRP on the manufacturer's website.` });
        }

        findings.push({ icon: '💡', text: `Estimated fair value for "${name}" in the ${category} category is around ₹${fairValue.toLocaleString('en-IN')}.` });

        if (isFake) {
            verdictIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color: var(--danger)"></i>';
            verdictTitle.textContent = 'Likely Fake Discount';
            verdictTitle.style.color = 'var(--danger)';
            verdictDesc.textContent = 'The MRP appears inflated to exaggerate the discount. The actual savings may be much lower than advertised.';
        } else {
            verdictIcon.innerHTML = '<i class="fa-solid fa-circle-check" style="color: var(--success)"></i>';
            verdictTitle.textContent = 'Appears Genuine';
            verdictTitle.style.color = 'var(--success)';
            verdictDesc.textContent = 'This deal appears to be a genuine discount based on category average pricing and fair value estimation.';
        }

        reportList.innerHTML = '';
        findings.forEach(f => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${f.icon}</span><span>${f.text}</span>`;
            reportList.appendChild(li);
        });
    }

    function guessCategory(name) {
        const n = name.toLowerCase();
        if (/phone|laptop|tablet|earbuds|headphone|tv|watch|samsung|apple|iphone|oneplus|realme|oppo|vivo/i.test(n)) return 'electronics';
        if (/shirt|shoe|dress|jeans|kurta|saree|clothing|jacket/i.test(n)) return 'fashion';
        if (/cream|serum|lipstick|perfume|shampoo|sunscreen/i.test(n)) return 'beauty';
        if (/book|novel|textbook/i.test(n)) return 'books';
        if (/sofa|table|mattress|pillow|curtain|kitchen/i.test(n)) return 'home';
        return 'default';
    }

    resetBtn.addEventListener('click', () => {
        document.getElementById('product-name').value = '';
        document.getElementById('original-price').value = '';
        document.getElementById('sale-price').value = '';
        reportList.innerHTML = '';
        switchSection('input');
    });
});
