// ---- the iWarehouse coupon card (shared by the game and coupon.html) ----
const IW = { orange: '#f57e24', black: '#000000', white: '#ffffff', grey: '#9a9a9a' };
const IW_LOGO = '@@ASSET:iwarehouse-logo-black.png@@';
const COUPON_CSS = `
.iwc{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:${IW.black};color:${IW.white};border-radius:22px;padding:22px 24px 18px;
  width:min(560px,92vw);box-sizing:border-box;text-align:left;position:relative;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.45);border:2px solid ${IW.orange}}
.iwc:before{content:'';position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(245,126,36,.35),rgba(245,126,36,0) 70%)}
.iwc .logo{height:34px;display:block;margin-bottom:6px}
.iwc .kick{color:${IW.orange};font-weight:800;letter-spacing:.14em;font-size:.74em;text-transform:uppercase}
.iwc h3{margin:.25em 0 .5em;font-size:1.55em;line-height:1.1}
.iwc .tiers{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:.4em 0 .8em}
.iwc .tier{border:1px solid #333;border-radius:14px;padding:10px 12px}
.iwc .tier b{display:block;font-size:1.7em;color:${IW.orange};line-height:1}
.iwc .tier span{font-size:.82em;color:#ddd}
.iwc .codebox{display:flex;gap:14px;align-items:center;background:#161616;border-radius:16px;padding:12px 14px;border:1px dashed ${IW.orange}}
.iwc .codebox .qr{background:#fff;border-radius:10px;padding:5px;line-height:0;flex:none}
.iwc .codebox .qr svg{width:104px;height:104px}
.iwc .num{font-size:.8em;color:${IW.grey};font-weight:700}
.iwc .code{font-family:ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace;font-size:1.45em;font-weight:800;letter-spacing:.06em;word-break:break-all}
.iwc .exp{font-size:.85em;margin-top:.25em}
.iwc .terms{font-size:.72em;color:#bbb;margin:.9em 0 0;padding-left:1.1em}
.iwc .terms li{margin:.15em 0}
.iwc .permit{font-size:.72em;color:#ddd;margin-top:.5em;font-weight:700}
.iwc .preview{background:${IW.orange};color:${IW.black};font-weight:900;text-align:center;border-radius:10px;padding:6px 8px;margin-bottom:10px;font-size:.85em}
`;
function couponCardHTML(c, cfg, qrSvg) {
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const exp = c.expires ? new Date(c.expires) : null;
  const expTxt = exp && !isNaN(exp) ? exp.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  const k = (cfg && cfg.coupon) || {};
  return `<div class="iwc">
    ${c.preview ? '<div class="preview">PREVIEW ONLY · not valid in store yet</div>' : ''}
    <img class="logo" src="${IW_LOGO}" alt="iWarehouse">
    <div class="kick">Stride Run · hidden-gem reward</div>
    <h3>${c.player ? e(c.player) + ', you found all 5 gems!' : 'You found all 5 gems!'}</h3>
    <div class="tiers">
      <div class="tier"><b>₱100 OFF</b><span>on a purchase of ₱10,000 – ₱19,999</span></div>
      <div class="tier"><b>₱200 OFF</b><span>on a purchase of ₱20,000 and up</span></div>
    </div>
    <div class="codebox">
      ${qrSvg ? `<div class="qr">${qrSvg}</div>` : ''}
      <div><div class="num">Coupon ${e(c.number)}</div><div class="code">${e(c.code)}</div>${expTxt ? `<div class="exp">Valid until <b>${e(expTxt)}</b></div>` : ''}</div>
    </div>
    <ul class="terms">
      <li>Show this code at ${e(k.where || 'any iWarehouse store')}. Staff check it before you pay.</li>
      <li>One use only, on one purchase of ₱10,000 or more. ₱200 is the maximum discount.</li>
      <li>Not convertible to cash and can't be combined with other coupons from this game.</li>
      <li>One coupon per device per month.${k.promoPeriod ? ' Promo period: ' + e(k.promoPeriod) + '.' : ''}</li>
    </ul>
    ${k.permit ? `<div class="permit">Per DTI Fair Trade Permit No. ${e(k.permit)}</div>` : ''}
  </div>`;
}
