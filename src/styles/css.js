export const CSS = `@font-face{font-family:"Noto Sans";font-style:normal;font-display:swap;font-weight:100 900;src:url(fonts/noto-sans-latin-wght-normal.woff2) format("woff2-variations"),url(fonts/noto-sans-latin-wght-normal.woff2) format("woff2")}
@font-face{font-family:"Jersey 10";font-style:normal;font-display:swap;font-weight:400;src:url(fonts/jersey-10-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Silkscreen";font-style:normal;font-display:swap;font-weight:400;src:url(fonts/silkscreen-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Silkscreen";font-style:normal;font-display:swap;font-weight:700;src:url(fonts/silkscreen-latin-700-normal.woff2) format("woff2")}

.ll{--on-status:#FFFFFF;--paper:#EDF0ED;--card:#FBFCFA;--ink:#18231E;--muted:#5C6A62;--line:#D3DAD4;--tape:#F4C20D;--up:#2E7B4E;--hold:#2F5E8C;--down:#B3402F;--ease:#7D5F10;--new:#6B4E9B;--stall:#8A4F1F;--solid:#18231E;--on-solid:#FFFFFF;--field:#FFFFFF;--field-line:#B7C0B9;--track:#E3E8E3;--done-bg:#E4EFE7;--done-line:#B9D3C1;--notice-bg:#F7F3DC;--warn-bg:#F6E4E0;--knob:#B9C2BB;--tag-good-bg:#DDEEE3;--tag-good:#1F6B3F;--tag-heavy-bg:#DFE8F2;--tag-heavy:#2A5584;--rest-bg:#18231E;--rest-fg:#FFFFFF;color-scheme:light;
 font-family:var(--body-font,"Noto Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--ink);background:var(--paper);min-height:100vh;display:flex;flex-direction:column;line-height:1.4;font-size:15px}
.ll.dark{--on-status:var(--paper);--paper:#0F1512;--card:#18211C;--ink:#E9EEEA;--muted:#9AA8A0;--line:#2C3832;--up:#63C48A;--hold:#7DB6EA;--down:#F28B79;--ease:#D4B35A;--new:#B79CE0;--stall:#E0A06A;--solid:#E9EEEA;--on-solid:#0F1512;--field:#0F1512;--field-line:#41504A;--track:#26312B;--done-bg:#1B3427;--done-line:#2F5A43;--notice-bg:#2B2A17;--warn-bg:#331E1B;--knob:#4A5851;--tag-good-bg:#1E3A2A;--tag-good:#8FDBAB;--tag-heavy-bg:#1F3248;--tag-heavy:#9CC8F0;--rest-bg:#2C3A33;--rest-fg:#FFFFFF;color-scheme:dark}
.ll *{box-sizing:border-box}
.ll .disp{font-family:var(--disp-font,"Avenir Next Condensed","Arial Narrow","Roboto Condensed","Helvetica Neue",sans-serif-condensed,Arial,sans-serif);text-transform:var(--disp-tt,none);font-weight:800;letter-spacing:-.01em;margin:0}
.ll h1,.ll h2,.ll h3,.ll p,.ll ul{margin:0}
.ll .loading{padding:40px;text-align:center;color:var(--muted)}
.ll .page{width:100%;max-width:560px;margin:0 auto;padding:calc(18px + env(safe-area-inset-top,0px)) 14px 96px}
.ll::before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);background:var(--paper);z-index:5}
.ll .stack{display:flex;flex-direction:column;gap:12px}
.ll .day{font-size:40px;line-height:1}
.ll .muted{color:var(--muted)} .ll .small{font-size:13px} .ll .strong{font-weight:700} .ll .grow{flex:1}
.ll .titlebar{display:flex;justify-content:space-between;align-items:flex-end;gap:10px}
.ll .card{background:var(--card);border:1px solid var(--line);border-radius:var(--r,12px);padding:14px}
.ll .card h2{font-size:22px;margin-bottom:6px} .ll .card h3{font-size:20px}
.ll .pills{display:flex;gap:6px;flex-wrap:wrap}
.ll .pill{border:1px solid var(--line);background:var(--card);color:var(--ink);padding:7px 12px;border-radius:6px;font-size:14px;cursor:pointer;font-weight:600}
.ll .pill.on{background:var(--solid);color:var(--on-solid);border-color:var(--solid)}
.ll button{font-family:inherit;color:inherit}
.ll button:focus-visible,.ll .inp:focus-visible,.ll summary:focus-visible{outline:3px solid var(--hold);outline-offset:2px}
.ll .switch{display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--card);padding:6px 10px;border-radius:999px;cursor:pointer}
.ll .switch .knob{width:26px;height:14px;border-radius:999px;background:var(--knob);position:relative;transition:background .15s}
.ll .switch .knob::after{content:"";position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:#fff;transition:transform .15s}
.ll .switch.on .knob{background:var(--hold)} .ll .switch.on .knob::after{transform:translateX(12px)}
.ll .notice{border-left:4px solid var(--tape);background:var(--notice-bg);padding:10px 12px;border-radius:0 8px 8px 0}
.ll .notice.warn{border-color:var(--down);background:var(--warn-bg)}
.ll .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.ll .ex-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.ll .ex-title h3{font-size:22px;line-height:1.05;margin-bottom:3px}
.ll .tape{background:var(--tape);color:#18231E;padding:4px 10px 3px;transform:rotate(-2deg);box-shadow:0 1px 0 rgba(0,0,0,.25);display:flex;align-items:baseline;gap:3px;flex-shrink:0;border-radius:2px;border-left:3px dashed rgba(0,0,0,.18);border-right:3px dashed rgba(0,0,0,.18)}
.ll .tape-n{font-size:40px;line-height:1} .ll .tape-u{font-size:13px;font-weight:700}
.ll .why{display:flex;gap:8px;align-items:flex-start;margin:10px 0 4px}
.ll .why p{flex:1}
.ll .why.next{margin-top:12px}
.ll .chip{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:4px;color:var(--on-status);font-size:12px;font-weight:700;white-space:nowrap;flex-shrink:0}
.ll .k-up,.ll .k-upweight{background:var(--up)} .ll .k-hold{background:var(--hold)} .ll .k-down{background:var(--down)} .ll .k-ease{background:var(--ease)} .ll .k-new{background:var(--new)} .ll .k-stall{background:var(--stall)} .ll .k-maxdb{background:var(--maxdb,#3A4B44)} .ll .k-deload{background:var(--muted)}
.ll .nx.k-up,.ll .nx.k-hold,.ll .nx.k-down,.ll .nx.k-ease,.ll .nx.k-new,.ll .nx.k-stall,.ll .nx.k-maxdb,.ll .nx.k-deload{background:none}
.ll .nx.k-up{color:var(--up);font-weight:700} .ll .nx.k-down{color:var(--down);font-weight:700} .ll .nx.k-stall{color:var(--stall);font-weight:700}
.ll .last{margin-bottom:6px}
.ll .sets{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.ll .setrow{display:flex;align-items:center;gap:6px}
.ll .setrow.done .inp{background:var(--done-bg);border-color:var(--done-line)}
.ll .setn{width:14px;text-align:center;font-size:13px}
.ll .inp{border:1px solid var(--field-line);background:var(--field);border-radius:6px;padding:9px 8px;font-size:16px;width:100%;color:var(--ink);font-family:inherit;font-variant-numeric:tabular-nums}
.ll .setrow .inp{width:52px;text-align:center;padding:9px 4px} .ll .setrow .inp.w{width:68px}
.ll .inp.mini{width:58px;padding:6px;font-size:16px;text-align:center}
.ll .inp.static{background:var(--track);display:flex;align-items:center}
.ll .inp.ta{min-height:110px;font-size:16px;font-family:ui-monospace,Menlo,monospace;margin:6px 0;resize:vertical}
.ll select.inp{padding:9px 6px}
.ll .step{width:30px;height:36px;border:1px solid var(--field-line);background:var(--field);border-radius:6px;display:grid;place-items:center;cursor:pointer;padding:0;flex-shrink:0}
.ll .step:disabled,.ll .inp:disabled{opacity:.7;cursor:default}
.ll .check{width:44px;height:44px;border-radius:8px;border:2px solid var(--ink);background:var(--field);display:grid;place-items:center;cursor:pointer;margin-left:auto;flex-shrink:0;color:transparent;transition:background .12s}
.ll .check.on{background:var(--up);border-color:var(--up);color:var(--on-status)}
.ll .card.complete{border-color:var(--up)}
.ll .card.complete.goal-hit{border-color:var(--tape);box-shadow:0 0 0 1px var(--tape)}
.ll .sec-intro{margin-bottom:12px}
.ll .setup-help{margin:0}
.ll .setup-help summary{cursor:pointer;padding:4px 0}
.ll .setup-steps{margin:10px 0 10px 18px;padding:0;display:flex;flex-direction:column;gap:10px;line-height:1.45}
.ll .stat-unit{font-family:inherit;font-size:13px;font-weight:600;color:var(--muted);margin-left:3px;letter-spacing:0}
.ll .field .height-row{display:flex;flex-direction:row;align-items:center;gap:6px;margin-top:0}
.ll .field .height-row .inp{width:52px;flex:none}
.ll .hw-row{display:flex;gap:14px;align-items:flex-start}
.ll .hw-row > .field{margin-top:0}
.ll .hw-row > .field{flex:none}
.ll .hw-row > .field .bw-inp{width:76px}
.ll .hw-row > .field.grow{flex:1;min-width:0}
.ll .age-field .inp{width:52px}
.ll .sex-row{margin:10px 0 4px}
.ll .sex-row .seg{margin:0;height:44px}
.ll .sex-row .seg .segb{height:100%}
.ll .hw-row + .chk{margin-top:2px}
.ll .bmi-link{margin:-2px 0 10px}
.ll .tw-row{display:flex;align-items:center;gap:6px;margin:10px 0 4px}
.ll .tw-row .strong{margin-right:auto}
.ll .tw-row .inp.w{width:72px;text-align:center}
.ll a.exlink{color:inherit;text-decoration:none}
.ll a.btn{text-decoration:none}
.ll a.link{display:inline-block}
.ll .ex-open{margin:-2px 0 8px}
.ll .page-title{font-size:26px;line-height:1.15;margin-bottom:4px}
.ll .day-head{display:flex;align-items:flex-start;gap:10px}
.ll .day-head .grow{flex:1;min-width:0}
.ll .day-date{font-weight:600;letter-spacing:.02em;margin-bottom:2px;display:flex;align-items:center;flex-wrap:wrap;gap:0 2px}
.ll .day-date .tag{margin-left:6px;letter-spacing:0}
.ll .day-tags .tag{margin-left:0;margin-right:5px}
.ll .dayrow{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);color:inherit;text-decoration:none}
.ll .dayrow:last-of-type{border-bottom:0}
.ll .dayrow .grow{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.ll .day-stats{margin:12px 0 4px}
.ll .day-empty,.ll .day-weigh{margin-top:10px}
.ll .day-nav{display:flex;justify-content:space-between}
.ll .ex-meta{margin-top:10px}
.ll .ex-note{margin-top:6px}
.ll .more-body.ex-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.ll .more-body.ex-actions > .btn{flex:1 1 0;width:auto}
.ll .more-body.ex-actions > .noteedit{flex-basis:100%;order:-1}
.ll .ex-actions > .noteedit{grid-column:1/-1}
.ll .cal-d:disabled{cursor:default}
.ll .card-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}
.ll .card-head h2{margin-bottom:0}
.ll .card-head .histfilter{margin:0;white-space:nowrap;flex:none}
.ll .chart-key{margin-top:4px}
.ll .tag-deload{background:var(--track);color:var(--muted)}
.ll .dz-card > p + p{margin-top:6px}
.ll .dz-card .field{margin-top:10px}
.ll .ex-foot{display:flex;justify-content:space-between;margin-top:8px}
.ll .link{background:none;border:0;padding:6px 0;font-size:13px;text-decoration:underline;cursor:pointer;color:var(--hold)} .ll .link.danger{color:var(--down)} .ll .link.confirm{font-weight:700}
.ll details{margin-top:6px} .ll summary{cursor:pointer;color:var(--hold);font-weight:600}
.ll .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:var(--solid);color:var(--on-solid);border:1px solid var(--solid);padding:11px 16px;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer}
.ll .btn.sm{padding:7px 12px;font-size:13px} .ll .btn.big{padding:15px;font-size:17px;width:100%}
.ll .btn.ghost{background:transparent;color:var(--ink)} .ll .btn.ghost.light{color:var(--rest-fg);border-color:var(--rest-fg)}
.ll .btn.danger{color:var(--down);border-color:var(--down)} .ll .btn.danger-solid{background:var(--down);border-color:var(--down);color:var(--on-status)}
.ll .field{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--muted);font-weight:600;margin:6px 0}
.ll .field .inp{color:var(--ink);font-weight:400}
.ll .run-fields{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end} .ll .run-fields .field{min-width:110px} .ll .run-fields .inp.w{width:100%}
.ll .run-toggle{display:flex;align-items:center;gap:8px;width:100%;background:none;border:0;padding:0;cursor:pointer;text-align:left} .ll .run-toggle .disp{font-size:20px}
.ll .run-body{margin-top:10px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.ll .addrow{padding:6px 14px}
.ll .summary{border:2px solid var(--ink)} .ll .summary h2{margin-bottom:2px}
.ll .unlocks{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.ll .nextlist{list-style:none;padding:0;margin:6px 0 10px;display:flex;flex-direction:column;gap:4px} .ll .nextlist li{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--line);padding:4px 0}
.ll .rest{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(74px + env(safe-area-inset-bottom,0px));width:calc(100% - 28px);max-width:532px;background:var(--rest-bg);color:var(--rest-fg);display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;z-index:5}
.ll .rest-n{font-size:28px}
.ll .toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(132px + env(safe-area-inset-bottom,0px));background:var(--card);color:var(--ink);border:1px solid var(--ink);padding:9px 14px;border-radius:8px;font-size:14px;z-index:6;max-width:90%}
.ll .nav{padding-bottom:env(safe-area-inset-bottom,0px);padding-top:22px;position:fixed;bottom:0;left:0;right:0;display:flex;justify-content:center;z-index:4;pointer-events:none}
.ll .nav::before{content:"";position:absolute;left:0;right:0;top:22px;bottom:0;background:var(--card);border-top:1px solid var(--line);z-index:-1}
.ll .nav .navb{pointer-events:auto}
.ll .nav-in{display:flex}
.ll .navb{flex:1;max-width:112px;background:none;border:0;padding:9px 2px 8px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11.5px;cursor:pointer;color:var(--muted);font-weight:600;border-top:3px solid transparent}
.ll .navb.on{color:var(--ink);border-top-color:var(--tape)}
.ll .bars{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.ll .bar-row{display:flex;align-items:center;gap:8px} .ll .bar-l{width:76px} .ll .bar-v{width:96px;text-align:left;font-variant-numeric:tabular-nums;white-space:nowrap}
.ll .bar-track{position:relative;flex:1;height:14px;background:var(--track);border-radius:3px;overflow:hidden}
.ll .band{position:absolute;top:0;bottom:0;background:var(--data-band,rgba(46,123,78,.18));border-left:1px dashed var(--data,var(--up));border-right:1px dashed var(--data,var(--up))}
.ll .bar-fill{position:absolute;left:0;top:0;bottom:0;border-radius:3px;transition:width .3s}
.ll .bar-fill.low{background:var(--data-low,#7C93A8)} .ll .bar-fill.ok{background:var(--data,var(--up))} .ll .bar-fill.high{background:var(--down)}
.ll .seg{display:flex;gap:0;margin:8px 0;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.ll .segb{flex:1;background:var(--card);border:0;border-right:1px solid var(--line);padding:8px 6px;font-size:13px;font-weight:600;cursor:pointer} .ll .segb:last-child{border-right:0}
.ll .segb.on{background:var(--solid);color:var(--on-solid)}
.ll .tally{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ll .tally-c{border-radius:8px;padding:10px 6px;text-align:center;color:#fff;display:flex;flex-direction:column}
.ll .tally-n{font-size:34px;line-height:1}
.ll .m-Bronze{background:#9C5F2E;color:#fff} .ll .m-Silver{background:#6A747C;color:#fff} .ll .m-Gold{background:#8F6A0A;color:#fff} .ll .m-Platinum{background:#4F7391;color:#fff}
.ll .medal{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:4px;font-size:12px;font-weight:700}
.ll .medal-row{margin-top:10px} .ll .medal-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:5px}
.ll .prog{height:8px;background:var(--track);border-radius:4px;overflow:hidden;margin-bottom:4px} .ll .prog-f{height:100%;background:var(--data-low,#9AA7A0);border-radius:4px}
.ll .prog-f.m-Bronze{background:#9C5F2E} .ll .prog-f.m-Silver{background:#6A747C} .ll .prog-f.m-Gold{background:#8F6A0A} .ll .prog-f.m-Platinum{background:#4F7391}
.ll .logrow{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)} .ll .logrow:last-child{border-bottom:0}
.ll .planrow{border-top:1px solid var(--line);padding:8px 0} .ll .planname{display:flex;justify-content:space-between;align-items:center;gap:8px}
.ll .plan-btns{display:flex;gap:4px} .ll .plan-fields{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px} .ll .plan-fields label{display:flex;flex-direction:column;gap:2px;color:var(--muted);font-weight:600}
.ll .newex{border-top:1px solid var(--line);margin-top:10px;padding-top:6px}
.ll .rules{padding-left:18px;display:flex;flex-direction:column;gap:5px}
.ll .seg .segb{flex:1}

.ll .setwrap{display:flex;flex-direction:column;gap:2px}
.ll .prevline{display:flex;justify-content:space-between;align-items:center;padding-left:20px;min-height:17px}
.ll .prev{color:var(--muted)} .ll .beat{color:var(--up);font-weight:700}
.ll .lastline{margin:2px 0 8px}
.ll .goalr{font-size:11px}
.ll .goalrow{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)}
.ll .goalhead{border-top:0;padding-bottom:0;font-weight:700}
.ll .goalhead .gcol{width:58px;text-align:center}
.ll .goalhead .gcol:last-child{margin-left:22px}
.ll .goaldash{width:14px;text-align:center;font-size:13px}
.ll .goal-wk{display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:600}
.ll .goal-wk .stepper-f{width:140px}
.ll .goalrow label{display:flex;flex-direction:column;gap:2px;color:var(--muted);font-weight:600}
.ll .k-frozen{background:var(--frozen,#3F6B78)}
.ll .tbl-h{font-size:18px;margin-top:14px}
.ll .tablewrap{overflow-x:auto;margin:6px 0 10px}
.ll table.hist{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
.ll .hist th{text-align:left;font-weight:700;color:var(--muted);padding:6px;border-bottom:2px solid var(--ink);white-space:nowrap}
.ll .hist td{padding:7px 6px;border-bottom:1px solid var(--line);vertical-align:top}
.ll .hist td:first-child{white-space:nowrap}
.ll .hist .num{text-align:right}
.ll .tag{display:inline-block;font-size:11px;font-weight:700;padding:1px 5px;border-radius:3px;margin-left:5px;white-space:nowrap}
.ll .tag-good{background:var(--tag-good-bg);color:var(--tag-good)} .ll .tag-heavy{background:var(--tag-heavy-bg);color:var(--tag-heavy)}
.ll .chk{display:flex!important;flex-direction:row!important;align-items:center;gap:10px!important;line-height:1.3;cursor:pointer}
.ll .plan-fields .chk{align-self:flex-end;padding-bottom:6px}
.ll input[type=checkbox]{width:20px;height:20px;margin:0;flex-shrink:0;accent-color:var(--hold);cursor:pointer}
.ll .routine-bar .chk{font-weight:600;font-size:14px}
.ll .card .pills{margin-top:12px}
.ll .newex>.chk{margin:8px 0 4px;font-weight:600;font-size:14px}
.ll .wb{flex-shrink:0;display:block}
.ll .wb-n{font-size:40px;line-height:1} .ll .wb-u{font-size:13px;font-weight:700}
.ll .wb-chalk,.ll .wb-board,.ll .wb-plain{display:flex;align-items:baseline;gap:4px;flex-shrink:0}
.ll .wb-chalk{background:#25312B;color:#F6F3EA;border:3px solid #B08A58;border-radius:4px;padding:4px 11px 2px;transform:rotate(-1.5deg);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.ll .wb-chalk .wb-n{text-shadow:0 0 1px rgba(255,255,255,.6),1px 1px 0 rgba(255,255,255,.12)}
.ll .wb-board{background:#15191A;border:2px solid #3A4144;border-radius:6px;padding:5px 11px 3px;color:#FFB224}
.ll .wb-board .wb-n{text-shadow:0 0 9px rgba(255,178,36,.55);letter-spacing:.02em}
.ll .wb-plain{border-bottom:4px solid var(--ink);padding:0 4px 1px;color:var(--ink)}
.ll .looks{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0 4px}
.ll .look{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 6px 10px;background:var(--paper);border:2px solid var(--line);border-radius:10px;cursor:pointer}
.ll .look.on{border-color:var(--ink);background:var(--card)}
.ll .look-prev{min-height:76px;display:grid;place-items:center}
.ll .look .wb-n{font-size:36px}
.ll .swatches{display:flex;gap:10px;margin-top:10px;align-items:center}
.ll .swatch{width:34px;height:34px;border-radius:50%;border:2px solid var(--line);cursor:pointer;padding:0}
.ll .swatch.on{border:3px solid var(--ink);box-shadow:0 0 0 2px var(--card) inset}
.ll .switchrow{display:flex;margin:6px 0}
.ll .hist-hint{margin-top:8px}
.ll .menu{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.ll .menurow{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:15px 14px;cursor:pointer}
.ll .menurow:last-child{border-bottom:0}
.ll .menu-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.ll .menu-t{font-weight:700;font-size:16px}
.ll .menu-d{font-size:13px;color:var(--muted);font-weight:400;line-height:1.3}
.ll .cat-title{font-size:26px;margin:2px 2px 0}
.ll .exren{margin:0 0 10px}
.ll .histfilter{margin-top:2px}
.ll .exren p{margin:8px 0 0}
.ll .dz-card{border:2px solid var(--down)}
.ll .dz-h{font-size:19px;margin:14px 0 2px}
.ll .dz-confirm{margin-top:12px;padding:12px;border:2px solid var(--down);border-radius:12px;background:var(--warn-bg);display:grid;gap:10px}
.ll .dz-confirm h3{margin:0;font-size:20px;color:var(--down)}


.ll .dz-ack{align-items:flex-start}
.ll .back{display:inline-flex;align-items:center;gap:2px;align-self:flex-start;background:none;border:0;padding:4px 6px 4px 0;color:var(--hold);font-weight:700;font-size:15px;cursor:pointer}
.ll .medal-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.ll .sorttag{color:var(--muted);font-weight:700;white-space:nowrap}
.ll .sortfield{margin:2px 0}
.ll .version{text-align:center;margin-top:6px}
.ll .setgrid{display:grid;grid-template-columns:30px 1fr 1fr;gap:8px 10px;align-items:center;margin:10px 0 14px}
.ll .setgrid .inp{width:100%;min-width:0;text-align:center}
.ll .setgrid .gh{font-size:12px;font-weight:700;color:var(--muted);text-align:center}
.ll .setgrid .setn{text-align:center}
.ll .btn.full{width:100%}
.ll .inp[type=date]{-webkit-appearance:none;appearance:none;min-width:0;max-width:100%;height:44px;display:block}
.ll .logrow .grow{min-width:0;word-break:break-word}
.ll .logrow .link{padding:10px 8px;min-width:40px;display:grid;place-items:center}
.ll .addpill{display:inline-flex;align-items:center;gap:4px;border-style:dashed}
.ll .routine-bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px}
.ll .routine-links{display:flex;gap:14px}
.ll .rules{margin-top:2px}
.ll button.tally-c{border:0;cursor:pointer;font-family:inherit;color:#fff;transition:opacity .15s}
.ll .tally-c.on{outline:3px solid var(--ink);outline-offset:2px}
.ll .tally-c.dim{opacity:.45}
.ll .tier-note,.ll .emptymsg{margin:2px 0}
.ll .ex-foot{flex-wrap:wrap;gap:4px 14px}
.ll .cal-head{display:flex;align-items:center;justify-content:space-between;margin:14px 0 8px}
.ll .cal-title{font-size:18px}
.ll .cal-nav{width:40px;height:40px;display:grid;place-items:center;background:var(--field);border:1px solid var(--field-line);border-radius:8px;cursor:pointer;padding:0}
.ll .cal-nav:disabled{opacity:.35;cursor:default}
.ll .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.ll .cal-h{text-align:center;font-size:12px;font-weight:700;color:var(--muted);padding-bottom:2px}
.ll .cal-d{aspect-ratio:1/1;display:grid;place-items:center;border:2px solid transparent;background:var(--track);border-radius:50%;font-size:13px;font-weight:600;color:var(--ink);cursor:pointer;padding:0;font-variant-numeric:tabular-nums;min-width:0}
.ll .cal-d.lift{background:var(--solid);color:var(--on-solid)}
.ll .cal-d.run{border:2px solid var(--solid);background:transparent}
.ll .cal-d.future{opacity:.35}
.ll{--vac:#7FA3B8;--vac-h:#C9DAE4}
.ll.dark{--vac:#5C7A8A;--vac-h:#33495A}
.ll .cal-d.vac{background:none;border-color:transparent;color:var(--ink);font-weight:800}
.ll .cal-d.vac::before{content:"";position:absolute;inset:-2px;border-radius:50%;background:repeating-conic-gradient(from -14deg,var(--muted) 0 28deg,transparent 28deg 45deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));pointer-events:none}

.ll .legend i.dot-vac{background:repeating-conic-gradient(from -14deg,var(--muted) 0 28deg,transparent 28deg 45deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1.5px));border:0}

.ll .vacnote{margin:6px 0 0}
.ll .wchange{margin:10px 0 4px;padding:10px 12px;border:1px solid var(--line);border-radius:12px}
.ll .wchange .field{margin:0 0 6px}
.ll .wchg{margin:4px 0 2px}
.ll .wchg-n{font-size:30px;line-height:1.1;margin-left:4px}
.ll .vacform{display:grid;gap:8px;margin:8px 0 12px}
.ll .vacrow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)}
.ll .cal-d.today{box-shadow:0 0 0 2px var(--tape)}
.ll .cal-d.both{border:2px solid var(--solid);color:var(--on-solid);padding:calc(10.5% - 2px);background:var(--solid);background-clip:content-box}
.ll .cal-d.sel{outline:3px solid var(--hold);outline-offset:1px}
.ll .legend{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin-top:10px}
.ll .legend i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.ll .dot-lift{background:var(--solid)} .ll .legend i.dot-run{border:1px solid var(--solid)}
.ll .legend i.dot-both{width:14px;height:14px;margin-right:6px;border:1px solid var(--solid);background:radial-gradient(circle closest-side at center,var(--solid) 0 70%,transparent 74%);vertical-align:-2px}
.ll .daypanel{margin-top:10px;border-top:1px solid var(--line);padding-top:8px;display:flex;flex-direction:column;gap:3px}
.ll .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}
.ll .stat{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:8px 4px;text-align:center;display:flex;flex-direction:column;gap:2px}
.ll .stat-n{font-size:22px;line-height:1.1}
.ll .stepper{display:flex;align-items:center;gap:10px;margin-top:6px}
.ll .verdict{margin:2px 0 8px}
.ll .stats.two{grid-template-columns:repeat(2,1fr)}
.ll .wchange-empty{margin:8px 0}
.ll .more-btn{margin-top:12px}
.ll .hist-foot{display:flex;flex-direction:column;align-items:flex-start;gap:12px;margin-top:12px}
.ll .hist-foot .why{margin:0}
.ll .wchange p+p{margin-top:2px}
.ll .editbox{border:1px solid var(--line);background:var(--paper);border-radius:10px;padding:10px;margin:6px 0}
.ll .editbox .row{margin-top:10px}
.ll .usernote{margin:4px 0 8px;background:var(--notice-bg);border-radius:6px;padding:6px 8px;word-break:break-word}
.ll .noteedit{flex-basis:100%;width:100%;margin:6px 0}
.ll .noteedit .inp.ta{min-height:72px;margin:0}
.ll .hist-note{margin:6px 0}
.ll .prh{display:flex;align-items:center;gap:6px;margin-top:8px}
.ll .prlist{list-style:none;padding:0;margin:4px 0 10px;display:flex;flex-direction:column;gap:3px}
.ll .prevline{justify-content:flex-end}
.ll .more{margin-top:8px}
.ll .more summary{padding:6px 0;list-style-position:inside}
.ll .more-body{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:8px 0 2px}
.ll .more-body > .btn{min-height:44px;font-size:14px;white-space:nowrap;padding:0 8px}
.ll .more-body > .btn{width:100%}
.ll .more-body .noteedit{grid-column:1/-1;order:-1}
.ll .more-body .btn.on{background:var(--track)}
.ll .icons{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}
.ll .iconopt{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px 8px;background:var(--paper);border:2px solid var(--line);border-radius:12px;cursor:pointer}
.ll .iconopt.on{border-color:var(--ink);background:var(--card)}
.ll .iconopt img{border-radius:14px;display:block}
.ll .steps{margin:6px 0 10px;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.ll .field .inp:not(.ta),.ll .setgrid .inp,.ll .run-fields .inp{height:44px}
.ll .run-fields .field.grow{flex:1 1 0;min-width:0}
.ll input[type=date]::-webkit-date-and-time-value{text-align:left;min-height:1.2em}
.ll input[type=date]::-webkit-datetime-edit{padding:0}
.ll .plan-ex{display:flex;flex-direction:column;gap:1px;min-width:0}
.ll .exgroup{font-size:13px;font-weight:700;color:var(--muted);margin:16px 0 4px}
.ll .exrow{border:1px solid var(--line);border-radius:10px;margin:6px 0;background:var(--paper);overflow:hidden}
.ll .exrow.open{background:var(--card);border-color:var(--ink)}
.ll .exhead{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;background:none;border:0;padding:10px 12px;cursor:pointer;min-height:50px}
.ll .exh-text{display:flex;flex-direction:column;gap:1px;min-width:0}
.ll .expanel{padding:4px 12px 12px;border-top:1px solid var(--line)}
.ll .card > .expanel{padding:0;border-top:0}
.ll .exgrid{display:grid;grid-template-columns:1fr 1fr;gap:0 10px;align-items:end}
.ll .exgrid3{display:grid;grid-template-columns:repeat(3,1fr);gap:0 8px;align-items:end}
.ll .exnote{margin:8px 0}
.ll .expanel .btn{margin-top:6px}
.ll .sr-only{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ll .page>.stack>.card:first-child,.ll .page>.stack>.sr-only+.card{margin-top:2px}
.ll .ok-note{color:var(--up)} .ll .bad-note{color:var(--down)}
.ll .btn:disabled{opacity:.45;cursor:default}
.ll .card>.chk{margin:10px 0 6px}
@media (prefers-reduced-motion:reduce){.ll *{transition:none!important}}
@media (max-width:380px){.ll .day{font-size:34px}.ll .tape-n{font-size:34px}.ll .setrow .inp{width:46px}.ll .setrow .inp.w{width:58px}}
.ll .userrow{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)}
.ll .userrow img{border-radius:10px;flex-shrink:0}
.ll .userrow .nm{display:flex;flex-direction:column;gap:2px;min-width:0}
.ll .errbox{white-space:pre-wrap;word-break:break-word;font-size:12px;background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:8px;max-height:220px;overflow:auto;margin:8px 0}
.ll .mm-figs,.ll .mm-legend,.ll .mm-info,.ll .mm-detail{--mm-body:var(--pm-body,#EDF0EE);--mm-static:var(--pm-static,#DCE1DE);--mm-fresh:var(--pm-fresh,#C9CFCB);--mm-l1:var(--pm-l1,#EFC77F);--mm-l2:var(--pm-l2,#EE9E6C);--mm-l3:var(--pm-l3,#DE6450);--mm-l4:var(--pm-l4,#A83245)}
.ll.dark .mm-figs,.ll.dark .mm-legend,.ll.dark .mm-info,.ll.dark .mm-detail{--mm-body:var(--pm-body,#2A352F);--mm-static:var(--pm-static,#323E38);--mm-fresh:var(--pm-fresh,#3B4741);--mm-l1:var(--pm-l1,#F0CC88);--mm-l2:var(--pm-l2,#F0A878);--mm-l3:var(--pm-l3,#E2725B);--mm-l4:var(--pm-l4,#C2475A)}
.ll .mm-figs{display:flex;justify-content:center;gap:2px;margin:6px 0 2px}
.ll .mm-figure{margin:0;flex:1;max-width:190px;text-align:center}
.ll .mm-fig{width:100%;height:auto;display:block}
.ll .mm-fig .mm-m{cursor:pointer;outline:none}
.ll .mm-fig .mm-m:focus-visible path{stroke:var(--hold);stroke-opacity:1;stroke-width:2.5}
.ll .mm-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin:6px 0;font-size:11px;color:var(--muted)}
.ll .mm-legend span{display:inline-flex;align-items:center;gap:4px}
.ll .mm-legend i{width:10px;height:10px;border-radius:3px;display:inline-block;border:1px solid rgba(0,0,0,.2)}
.ll .mm-info{border-top:1px solid var(--line);padding-top:8px;min-height:56px}
.ll .mm-info p{margin:4px 0}
.ll .mm-lvl{display:inline-block;padding:1px 9px;border-radius:999px;font-size:12px;font-weight:700;margin-left:8px;border:1px solid rgba(0,0,0,.15)}
.ll .mm-numbers{margin-top:8px}
.ll .viewseg{margin-bottom:2px}
.ll .medal-note{margin:2px 0 0}
.ll .ach-total{text-align:center}
.ll .ach-n{font-size:48px;line-height:1}
.ll .ach{display:flex;gap:12px;align-items:flex-start}
.ll .ach-badge{flex:0 0 46px;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--track);color:var(--muted)}
.ll .ach.on .ach-badge{background:var(--accent,var(--tape));color:var(--on-accent,#18231E)}
.ll .ach-body{flex:1;min-width:0}
.ll .ach-body p{margin:4px 0 0}
.ll .ach-top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.ll .ach-title{font-size:18px}
.ll .ach:not(.on) .ach-title{color:var(--muted)}
.ll .ach-pts{border:1px solid var(--line);border-radius:999px;padding:0 9px;white-space:nowrap}
.ll .ach.on .ach-pts{background:var(--accent,var(--tape));color:var(--on-accent,#18231E);border-color:var(--accent,var(--tape))}
.ll .achchip{display:inline-flex;align-items:center;gap:5px;background:var(--accent,var(--tape));color:var(--on-accent,#18231E);border-radius:999px;padding:3px 10px;font-weight:700;font-size:13px}
.ll .run-week{margin:6px 0 0}
.ll .run-goals p{margin:4px 0}
.ll .plan-goal{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:2px 0 4px}
.ll .timerbtn{width:40px;height:36px;border:1px solid var(--field-line);background:var(--field);border-radius:6px;display:grid;place-items:center;cursor:pointer;padding:0;flex-shrink:0}
.ll .timerbtn.on{background:var(--solid);color:var(--on-solid);border-color:var(--solid)}
.ll .timerbtn:disabled{opacity:.5;cursor:default}
.ll .setrow .inp.hit{border-color:var(--up);background:var(--done-bg)}
@media (max-width:380px){.ll .setrow.timed{gap:4px}.ll .setrow.timed .step{width:26px}.ll .setrow.timed .timerbtn{width:34px}.ll .setrow.timed .inp.w{width:52px}}
.ll .pals{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.ll .pal{border:2px solid var(--line);background:var(--card);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:3px;cursor:pointer;text-align:left}
.ll .pal.on{border-color:var(--solid)}
.ll .pal-sw{display:flex;height:26px;border-radius:6px;overflow:hidden;border:1px solid rgba(0,0,0,.15);margin-bottom:3px}
.ll .pal-sw i{flex:1}
.ll .confetti{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:60}
.ll .confetti i{position:absolute;top:-20px;opacity:0;animation-name:cfall;animation-timing-function:linear;animation-fill-mode:forwards}
@keyframes cfall{0%{opacity:1;transform:translate3d(0,0,0) rotate(0)}85%{opacity:1}100%{opacity:0;transform:translate3d(var(--dx),105vh,0) rotate(720deg)}}
@media (prefers-reduced-motion:reduce){.ll .confetti{display:none}}

/* Roomier set rows: bigger steppers and more space between controls */
.ll .sets{gap:10px}
.ll .setrow{gap:7px}
.ll .setrow .inp{height:42px}
.ll .setrow .step,.ll .tw-row .step{width:36px;height:42px}
.ll .setrow .inp.w{width:56px}
.ll .setrow.timed{gap:6px}
.ll .setrow.timed .step{width:32px}
.ll .setrow.timed .timerbtn{width:38px;height:42px}
.ll .tw-row{gap:8px}
.ll .adduser-toggle{width:100%;display:flex;align-items:center;justify-content:center;gap:6px}
.ll .adduser-body{margin-top:12px}
.ll .btn.danger.confirm{background:var(--down);border-color:var(--down);color:var(--on-status)}
.ll .nav-today{position:relative;border-top-color:transparent!important;padding-top:0;justify-content:flex-start}
.ll .nav-disc{width:64px;height:64px;margin-top:-22px;border-radius:50%;background:var(--solid);color:var(--on-solid);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-size:12px;font-weight:800;border:4px solid var(--paper);box-shadow:0 2px 8px rgba(0,0,0,.18)}
.ll .nav-today.on .nav-disc{background:var(--tape);color:var(--on-tape,#18231E)}
.ll .iconbtn{width:42px;height:42px;flex:none;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer}
.ll .ex-top{display:flex;gap:8px;align-items:center}
.ll .ex-search{flex:1;display:flex;align-items:center;gap:8px;border:1px solid var(--field-line);background:var(--field);border-radius:8px;padding:0 10px;color:var(--muted)}
.ll .ex-search input{flex:1;min-width:0;border:0;background:none;outline:none;font:inherit;font-size:16px;color:var(--ink);padding:10px 0}
.ll .ex-grp{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:6px 2px 6px}
.ll .ex-list{background:var(--card);border:1px solid var(--line);border-radius:var(--r,12px);overflow:hidden}
.ll .ex-item{width:100%;display:flex;align-items:center;gap:10px;padding:11px 12px;border:0;border-top:1px solid var(--line);background:none;text-align:left;cursor:pointer;color:var(--ink)}
.ll .ex-item:first-child{border-top:0}
.ll .ex-item svg{color:var(--muted);flex:none}
.ll .ex-nm{display:block;font-weight:700;font-size:15px;line-height:1.2}
.ll .ex-sub{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}
.ll .me-top{display:flex;justify-content:flex-end;margin-bottom:-4px}
.ll .me-head{display:flex;gap:14px;align-items:center}
.ll .me-head{flex-wrap:wrap;row-gap:4px}
.ll .me-team{display:flex;align-items:flex-end;gap:6px;flex:0 0 100%;padding-left:78px;box-sizing:border-box}
.ll.desk .me-team{flex:none;padding-left:0}
.ll .me-teammate{width:48px;height:48px;display:flex;align-items:flex-end;justify-content:center;border-radius:10px}
.ll .me-teammate:hover{background:rgba(0,0,0,.05)}
.ll .me-avatar{width:64px;height:64px;border-radius:16px;flex:none}
.ll .me-name{font-size:30px;line-height:1.05;margin:0}
.ll .mm-numbers{margin-top:14px}
.ll .me-chips{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.ll .me-chip{font-size:12.5px;font-weight:700;padding:3px 8px;border-radius:6px;background:var(--track);color:var(--ink)}
.ll .me-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ll .me-stat{background:var(--card);border:1px solid var(--line);border-radius:var(--r,12px);padding:10px;text-align:center;font:inherit;color:var(--ink)}
.ll .wbadge{font-size:14px;font-weight:800;color:var(--ink);background:var(--track);padding:3px 8px;border-radius:6px}
.ll .wbtns{margin-top:10px}
.ll .btn.ghost.on{background:var(--track)}
.ll .me-stat b{display:block;font-size:24px;line-height:1.1}
.ll .me-stat b small{font-size:13px;color:var(--muted)}
.ll .me-stat span{font-size:12px;color:var(--muted);font-weight:600}
.ll .mbadges{display:grid;margin-top:12px;background:var(--paper);border:1px solid var(--line);border-radius:10px}
.ll .mbadge{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:10px 6px;min-width:0;border-left:1px solid var(--line)}
.ll .mbadge:first-child{border-left:0}
.ll .mb-disc{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;flex:none;margin-bottom:4px}
.ll .mb-disc.none{background:var(--track);color:var(--muted)}
.ll .mb-num{font-size:18px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}
.ll .mb-label{font-size:12px;font-weight:700;color:var(--muted);line-height:1.2}
.ll .page-title{font-size:32px;line-height:1.1;margin:2px 0 4px}
.ll .sec-h{display:flex;justify-content:space-between;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:16px 2px 6px}
.ll .rlist{background:var(--card);border:1px solid var(--line);border-radius:var(--r,12px)}
.ll .rlist>*{border-top:1px solid var(--line);background:var(--card)}
.ll .rlist>*:first-child{border-top:0;border-radius:var(--r,12px) var(--r,12px) 0 0}
.ll .rlist>*:last-child{border-radius:0 0 var(--r,12px) var(--r,12px)}
.ll .rlist>*:only-child{border-radius:var(--r,12px)}
.ll .lifted{box-shadow:0 6px 18px rgba(0,0,0,.18);border-top-color:transparent!important}
.ll .grip{display:flex;align-items:center;justify-content:center;width:36px;align-self:stretch;color:var(--muted);touch-action:none;cursor:grab;flex:none}
.ll .rrow{display:flex;align-items:stretch}
.ll .rrow-main{flex:1;display:flex;align-items:center;gap:10px;padding:13px 12px;border:0;background:none;text-align:left;cursor:pointer;color:var(--ink);min-width:0}
.ll .rrow .grip+.rrow-main{padding-left:0}
.ll .rrow-main svg{color:var(--muted);flex:none}
.ll .rr-nm{display:block;font-weight:800;font-size:17px;line-height:1.15}
.ll .rr-sub{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}
.ll .dash-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:6px;padding:12px;border:1.5px dashed var(--field-line);border-radius:var(--r,12px);font:inherit;font-weight:700;color:var(--ink);background:none;margin-top:12px;cursor:pointer}
.ll .newroutine{margin-top:12px}
.ll .sw{width:46px;height:28px;border-radius:14px;background:var(--field-line);position:relative;flex:none;border:0;cursor:pointer;padding:0;transition:background .15s}
.ll .sw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:left .15s}
.ll .sw.on{background:var(--up)}
.ll .sw.on::after{left:21px}
.ll .swrow{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:15px;font-weight:600;min-height:36px}
.ll .rp-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
.ll .rp-rot{padding-top:8px;padding-bottom:10px}
.ll .rp-rot p{margin:2px 0 0}
.ll .rx-head{display:flex;align-items:stretch}
.ll .rx-main{flex:1;display:flex;align-items:center;gap:10px;padding:11px 12px 11px 0;border:0;background:none;text-align:left;cursor:pointer;color:var(--ink);min-width:0}
.ll .rx-nm{display:block;font-weight:700;font-size:15px;line-height:1.2}
.ll .rx-lock{margin-left:5px;color:var(--hold);vertical-align:-1px}
.ll .rx-sub{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}
.ll .goalchip{font-weight:800;font-size:14px;padding:4px 9px;border-radius:7px;background:var(--track);white-space:nowrap;flex:none}
.ll .rx.open .rx-head{border-bottom:1px solid var(--line)}
.ll .rx-body{padding:12px 12px 14px;display:flex;flex-direction:column;gap:10px}
.ll .rx-note{margin:0}
.ll .rx-actions{justify-content:space-between;margin-top:2px}
.ll .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ll .stepper-f .lbl{display:block;font-size:12px;font-weight:700;color:var(--muted);margin-bottom:4px;white-space:nowrap}
.ll .stepper{display:flex;align-items:center;border:1px solid var(--field-line);border-radius:8px;overflow:hidden;background:var(--field)}
.ll .stepper b{flex:1;text-align:center;font-size:16px;font-variant-numeric:tabular-nums;min-width:0}
.ll .stepper button{width:28px;height:40px;border:0;background:none;font-size:20px;color:var(--ink);cursor:pointer;flex:none;padding:0}
.ll .stepper button:disabled{color:var(--field-line);cursor:default}
.ll .danger-text{display:block;margin:6px auto 0;background:none;border:0;color:var(--down);font:inherit;font-weight:700;font-size:15px;padding:10px 14px;border-radius:8px;cursor:pointer}
.ll .danger-text.confirm{background:var(--down);color:var(--on-status)}
.ll .sheet-wrap{position:fixed;inset:0;z-index:20}
.ll .sheet-scrim{position:absolute;inset:0;background:rgba(10,15,12,.45)}
.ll .sheet{position:absolute;left:0;right:0;bottom:0;top:max(60px,env(safe-area-inset-top,0px) + 40px);max-width:640px;margin:0 auto;background:var(--card);border-radius:18px 18px 0 0;padding:16px 16px 0;display:flex;flex-direction:column;gap:10px;box-shadow:0 -4px 20px rgba(0,0,0,.2)}
.ll .sheet-head{display:flex;justify-content:space-between;align-items:center}
.ll .sheet-head h2{font-size:22px;margin:0}
.ll .sheet-pills{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px;margin:0}
.ll .sheet-pills .pill{flex:none}
.ll .sheet-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px));overscroll-behavior:contain}
.ll .pick{width:100%;display:flex;align-items:center;gap:10px;padding:10px 2px;border:0;border-top:1px solid var(--line);background:none;text-align:left;cursor:pointer;color:var(--ink)}
.ll .pick:disabled{cursor:default;opacity:1}
.ll .addc{width:30px;height:30px;border-radius:50%;border:1.5px solid var(--field-line);display:flex;align-items:center;justify-content:center;flex:none}
.ll .addc.on{background:var(--up);border-color:var(--up);color:var(--on-status)}
.ll .pick:disabled .addc.on{opacity:.55}
.ll .sheet-foot{margin-top:12px}
.ll .sheet .ex-search{flex:none}
.ll .card>.newex:first-child{border-top:0;padding-top:0;margin-top:0}
.ll .mb-bar{display:block;width:78%;max-width:96px;height:5px;border-radius:3px;background:var(--track);overflow:hidden;margin-top:6px}
.ll .mb-bar i{display:block;height:100%;border-radius:3px}
.ll .mb-next{font-size:11.5px;color:var(--muted);margin-top:3px;white-space:nowrap}
.ll .medal-head+.mbadges{margin-top:8px}
.ll .day-steps{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:14px;font-weight:700;color:var(--muted)}
.ll .health-path{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;background:var(--track);padding:1px 5px;border-radius:4px;word-break:break-all}
.ll .copyline{display:flex;align-items:center;gap:6px;margin-top:4px;flex-wrap:wrap}
.ll .setup-steps ul{margin:4px 0 0;padding-left:18px}
.ll .setup-steps ul li{margin-top:3px}
.ll .day-top{display:flex;justify-content:space-between;align-items:center}
.ll .day-arrows{display:flex;gap:8px}
.ll .iconbtn.off{opacity:.35}
.ll .stp-chart{margin-top:12px}
.ll .stp-bars{position:relative;height:120px;display:flex;gap:8px}
.ll .stp-chart.dense .stp-bars,.ll .stp-chart.dense .stp-x{gap:2px}
.ll .stp-col{flex:1;display:flex;justify-content:center;min-width:0}
.ll .stp-slot{width:100%;max-width:40px;height:100%;display:flex;align-items:flex-end}
.ll .stp-bar{width:100%;border-radius:3px 3px 0 0;background:var(--stp-bar,var(--field-line));min-height:2px}
.ll .stp-bar.hit{background:var(--steps-bar,#2E7B4E)}
.ll.dark .stp-bar.hit{background:var(--steps-bar,#3FA46A)}
.ll .stp-bar.partial{background:linear-gradient(90deg,var(--knob) 60%,transparent 0) top left/10px 1.5px repeat-x,linear-gradient(90deg,var(--knob) 60%,transparent 0) bottom left/10px 1.5px repeat-x,linear-gradient(0deg,var(--knob) 60%,transparent 0) top left/1.5px 10px repeat-y,linear-gradient(0deg,var(--knob) 60%,transparent 0) top right/1.5px 10px repeat-y;box-shadow:none}
.ll .stp-bar.partial.hit{background:var(--steps-bar,var(--up));box-shadow:none}
.ll .stp-goal{position:absolute;left:0;right:0;border-top:1.5px dashed var(--muted);opacity:.7;pointer-events:none;z-index:1}
.ll .stp-x{display:flex;gap:8px;margin-top:4px}
.ll .stp-x span{flex:1;text-align:center;font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:visible;min-width:0}
.ll .stp-chart.dense .stp-x span:last-child{text-align:right;direction:rtl}
.ll .stp-foot{margin:8px 0 0}
.ll .cal-d{position:relative}
.ll .cal-steps{position:absolute;left:39%;right:39%;bottom:16%;height:3px;border-radius:2px;background:var(--steps,#3FA46A);pointer-events:none}.ll .cal-n{position:relative}
.ll .legend i.dot-steps{width:12px;height:3px;border-radius:2px;background:var(--steps,#3FA46A);vertical-align:3px}
.ll h3.sc-h{font-size:16px;line-height:1.25;font-weight:800;margin:18px 0 4px}
.ll .sc{background:#1C1C1E;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px;margin-top:8px;color:#fff}
.ll .sc-a{background:#2C2C2E;border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5}
.ll .sc-a b{font-weight:700}
.ll .sc-in{margin-left:18px}
.ll .sc-end{color:#c7c7cc;font-weight:600}
.ll .sc-n{flex:none;width:20px;height:20px;border-radius:50%;background:#FF453A;color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:2px}
.ll .sc-d{color:#e5e5ea;font-size:13.5px;margin-top:2px;word-break:break-word}
.ll .sc-v{display:inline-block;color:#0A84FF;background:rgba(10,132,255,.18);padding:0 6px;border-radius:5px;margin:1px 1px;white-space:nowrap}
.ll .sc-url{color:#0A84FF;word-break:break-all}
.ll .sc .health-path{background:rgba(255,255,255,.1);color:#FFD60A;word-break:normal;white-space:nowrap}
.ll .sc-kv{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin-top:8px}
.ll .sc-kv>span:nth-child(odd){color:#98989d}
.ll .sc-note{font-size:12px;color:#FF9F0A;margin-top:4px;font-weight:600}
.ll .sc .copyline{margin-top:6px}
.ll .sc .btn.ghost{color:#fff;border-color:#48484a}
.ll .sc-tip{font-size:13.5px;background:var(--track);border-left:4px solid #FF9F0A;border-radius:10px;padding:10px 12px;margin-top:8px;line-height:1.45;scroll-margin:80px}
.ll .sc-tip.flash{animation:tipflash 1.4s ease-out}
@keyframes tipflash{0%,30%{background:#FFE3B3}100%{background:var(--track)}}
.ll .sc-tipl{display:inline-block;font-size:11.5px;font-weight:800;color:#18231E;background:#FFB340;border-radius:999px;padding:1px 8px;margin-right:6px;vertical-align:1px}
.ll .sc-tips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.ll .sc-tipbtn{display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:13px;font-weight:800;color:#18231E;background:#FFB340;border:0;border-radius:999px;padding:5px 12px;cursor:pointer}
.ll .sc-tip ul{margin:6px 0 0;padding-left:18px}
.ll .sc-tip li{margin-top:4px}
.ll .sc-t{font-size:14.5px;line-height:1.6}
.ll .sc-rows{margin-top:6px;font-size:13.5px;color:#e5e5ea;display:flex;flex-direction:column}
.ll .sc-rows>div{padding:5px 0;border-top:1px solid #3a3a3c;line-height:1.6}
.ll .sc-row{display:flex;justify-content:space-between;align-items:center}
.ll .sc-blue{color:#0A84FF}
.ll .sc-sw{width:34px;height:20px;border-radius:10px;background:#48484a;position:relative;flex:none}
.ll .sc-sw::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff}
.ll .sc-sw.on{background:#30D158}.ll .sc-sw.on::after{left:16px}
.ll .sc-box{margin-top:6px;padding:8px 0 4px;border-top:1px solid #3a3a3c;font-size:13.5px}
.ll .sc-more{display:inline-flex;width:18px;height:18px;border:1.5px solid #0A84FF;border-radius:50%;color:#0A84FF;align-items:center;justify-content:center;font-size:14px;line-height:1;vertical-align:-3px}
.ll .hk-err{color:var(--down);font-weight:600}
.ll .sc-sub{font-size:12.5px;color:#98989d;margin-top:6px}
.ll .today-cards,.ll .me-pair{display:contents}
.ll .home{display:flex;flex-direction:column;gap:20px}
.ll .home-row{display:grid;gap:20px}
.ll .home-tiles{grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr))}
.ll .home-mid{display:flex;flex-wrap:wrap;align-items:stretch}
.ll .home-mid>.home-closest{flex:2 1 520px;min-width:0}
.ll .home-mid>.home-week{flex:1 1 300px;min-width:0}
.ll .home-pair{grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr))}
.ll .home-today{display:flex;justify-content:space-between;gap:20px;background:var(--solid);color:var(--on-solid);border-radius:18px;padding:24px 26px;text-decoration:none;min-height:170px;box-sizing:border-box}
.ll.dark .home-today{background:var(--home-today,#25332B);color:#fff}
.ll .home-tl{display:flex;flex-direction:column;gap:6px;min-width:0}
.ll .home-k{font-size:12.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;opacity:.7}
.ll .home-big{font-size:52px;line-height:1}
.ll .home-big2{font-size:40px;line-height:1}
.ll .home-sub{opacity:.75}
.ll .home-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto}
.ll .home-chip{font-size:13px;font-weight:700;padding:3px 9px;border-radius:6px;background:rgba(255,255,255,.12)}
.ll .home-start{align-self:center;flex:none;padding:14px 26px;border-radius:12px;background:var(--tape);color:var(--on-tape,#18231E);font-weight:800;font-size:18px}
.ll .home-quick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:22px 24px;margin:0}
.ll .home-q{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.ll .home-q+.home-q{border-left:1px solid var(--line);padding-left:18px}
.ll .home-q .btn{margin-top:auto;text-decoration:none}
.ll .home .card{margin:0}
.ll .home-cm{display:grid;grid-template-columns:34px minmax(0,1.3fr) minmax(0,1.5fr) 78px 24px;gap:12px;align-items:center;font-size:14px;padding:7px 0;color:var(--ink);text-decoration:none;border-top:1px solid var(--line)}
.ll .home-cm-n{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .home-cm-v{text-align:right;font-weight:700;white-space:nowrap}
.ll .home-bar{height:10px;border-radius:5px;background:var(--track);overflow:hidden}
.ll .home-bar i{display:block;height:100%}
.ll .home-wk{display:flex;align-items:center;gap:12px;padding:6px 0;border-top:1px solid var(--line);font-size:14px;color:var(--ink);text-decoration:none}
.ll .home-wk-d{width:36px;color:var(--muted);font-weight:700}
.ll .home-tag{font-size:12px;font-weight:800;padding:2px 8px;border-radius:6px;flex:none}
.ll .home-tag.t-done{background:var(--tag-good-bg);color:var(--tag-good)}
.ll .home-tag.t-today{background:var(--tape);color:var(--on-tape,#18231E)}
.ll .home-tag.t-rest{background:var(--track);color:var(--muted)}
.ll .home-tag.t-warn{background:var(--warn-bg);color:var(--down)}
.ll .home-spread{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:12px}
.ll .home-sp{border-radius:12px;padding:14px 16px;color:#fff;display:flex;flex-direction:column;font-weight:700;text-decoration:none;transition:transform .12s ease,box-shadow .12s ease}
.ll .home-sp:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(0,0,0,.18)}
@media (prefers-reduced-motion:reduce){.ll .home-sp{transition:none}.ll .home-sp:hover{transform:none}}
.ll .home-sp.none{background:var(--track);color:var(--ink)}
.ll .home-sp .disp{font-size:38px;line-height:1}
.ll .home-link{color:var(--hold);text-decoration:none}
.ll .home-li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid var(--line);font-size:14px;color:var(--ink);text-decoration:none}
.ll .home-li>span:last-child{flex:none}
.ll .topbar{position:sticky;top:0;z-index:6;background:var(--card);border-bottom:1px solid var(--line)}
.ll .topbar-in{max-width:1320px;margin:0 auto;padding:10px 32px;display:flex;align-items:center;gap:8px 24px;flex-wrap:wrap}
.ll .topbar-logo{font-size:26px;color:var(--ink);text-decoration:none}
.ll .topbar-nav{display:flex;flex-wrap:wrap;gap:4px;flex:1}
.ll .topb{padding:9px 14px;border-radius:9px;color:var(--muted);font-weight:600;text-decoration:none}
.ll .topb:hover{background:var(--track);color:var(--ink)}
.ll .topb.on{background:var(--solid);color:var(--on-solid);font-weight:800}
.ll.desk .page{max-width:880px;padding:28px 32px 110px}
.ll.desk .page.wide{max-width:1320px}
.ll.desk .me-top{display:none}
.ll.desk .today-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr));gap:16px}
.ll.desk .today-cards>*{margin:0}
.ll.desk .me-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr));gap:16px}
.ll.desk .me-pair>*{margin:0}
.ll.desk .rest{left:0;right:0;bottom:0;transform:none;width:auto;max-width:none;border-radius:0;padding:14px max(32px,calc((100% - 1256px) / 2));padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}
.ll .me-fat{display:contents}
.ll.desk .me-fat{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:28px;align-items:start}
.ll.desk .me-fat .mm-numbers{margin-top:0}
.ll .topbar-nav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
.ll .topb{white-space:nowrap}
@media (max-width:700px){.ll .topbar-in{padding:8px 14px;gap:8px;flex-wrap:nowrap}.ll .topbar-logo{font-size:20px}.ll .home-cm{grid-template-columns:34px minmax(0,1fr) auto;row-gap:4px}.ll .home-cm>.home-md.next{display:none}.ll .home-bar{grid-column:2 / -1}.ll .home-quick{grid-template-columns:1fr}.ll .home-q+.home-q{border-left:0;padding-left:0;border-top:1px solid var(--line);padding-top:14px}.ll.desk .page{padding:18px 14px 110px}}
.ll .me-headrow{display:contents}
.ll.desk .home .me-headrow{display:flex;align-items:stretch;gap:12px;flex-wrap:wrap}
.ll.desk .home .me-headrow .me-head{align-self:center}
.ll.desk .home .home-wbtn{align-self:stretch;height:auto;border-radius:var(--r,12px);padding:0 26px}
.ll.desk .home .me-headrow .me-head{flex:1 1 320px}
.ll.desk .home .me-headrow .me-stats{flex:0 1 auto;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(120px,auto);margin:0}
.ll .fillcard{display:flex;flex-direction:column}
.ll .wpw-chart{position:relative}
.ll .wpw-in{position:absolute;inset:0}
.ll .fillcard .wpw-chart{flex:1;min-height:180px}
.ll .home-pair>.card,.ll .home-pair>section{margin:0}
.ll .home-ach{background:var(--solid);color:var(--on-solid);text-decoration:none}
.ll .home-ach small{font-size:16px;opacity:.7}
.ll .home .stack{gap:20px}
.ll .home-cal{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px;align-items:start}
.ll .home-cal>.card,.ll .home-cal-side>.card{border:0;box-shadow:none;background:none;padding:0;margin:0}
.ll .home-cal-side{display:flex;flex-direction:column;gap:18px}
.ll .home-week h2{margin-top:0}
.ll .home-wbtn{display:inline-flex;align-items:center;gap:6px;flex:none}
.ll .home-wform{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px;margin:0}
.ll .home-wform .field{margin:0;min-width:160px}
@media (max-width:900px){.ll .home-cal{grid-template-columns:1fr}}
.ll .home-cm-t{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.ll .home-md{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;flex:none}
.ll .home-md.none{background:var(--track);color:var(--muted)}
.ll .home-md.next{width:24px;height:24px;opacity:.9}
.ll .home-streaks{margin:0}
.ll.desk .home-cal .cal-title{font-size:28px}
.ll.desk .home-cal .cal-h{font-size:14px}
.ll .home-hero{display:flex;gap:18px;align-items:center;background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
.ll .home-ring{--p:0%;width:84px;height:84px;border-radius:50%;flex:none;display:grid;place-items:center;background:radial-gradient(closest-side,var(--paper) calc(100% - 9px),transparent calc(100% - 8px)),conic-gradient(var(--ink) var(--p),var(--track) 0)}
.ll .home-ring.hit{background:radial-gradient(closest-side,var(--paper) calc(100% - 9px),transparent calc(100% - 8px)),conic-gradient(var(--steps,#3FA46A) var(--p),var(--track) 0)}
.ll .home-ring span{font-size:22px}
.ll .home-hero-n{font-size:34px;line-height:1}
.ll .home-hero-n span{font-size:16px;color:var(--muted);font-family:var(--body-font,inherit);font-weight:600}
.ll .home-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.ll .home-sd{border:1px solid var(--line);border-radius:10px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--muted);text-decoration:none;min-width:0}
.ll .home-sd b{font-size:15px;color:var(--ink)}
.ll .home-sd-w{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .home-sd.done{background:var(--done-bg);border-color:var(--done-line)}
.ll .home-sd.done .home-sd-w{font-weight:700;color:var(--ink)}
.ll .home-sd.today{border-color:var(--tape);box-shadow:inset 0 0 0 1px var(--tape)}
.ll .home-sd.fut{opacity:.6}
.ll .home-sd:hover{border-color:var(--knob)}
.ll .home-wpw h2{margin-top:0}
.ll .home-wb-bars{position:relative;height:210px;display:flex;align-items:flex-end;gap:7px;border-bottom:1px solid var(--line)}
.ll .home-wb-col{flex:1;height:100%;display:flex;align-items:flex-end}
.ll .home-wb-col i{display:block;width:100%;background:var(--solid);border-radius:4px 4px 0 0;min-height:2px}
.ll .home-wb-col i.lo{background:var(--knob)}
.ll .home-wb-col i.cur{background:linear-gradient(90deg,var(--solid) 60%,transparent 0) top left/10px 1.5px repeat-x,linear-gradient(90deg,var(--solid) 60%,transparent 0) bottom left/10px 1.5px repeat-x,linear-gradient(0deg,var(--solid) 60%,transparent 0) top left/1.5px 10px repeat-y,linear-gradient(0deg,var(--solid) 60%,transparent 0) top right/1.5px 10px repeat-y;border-radius:4px 4px 0 0}
.ll .home-wb-goal{position:absolute;left:0;right:0;border-top:1.5px dashed var(--muted);opacity:.7;z-index:1;pointer-events:none}
.ll .home-wb-goal span{position:absolute;right:0;top:-17px;font-size:11px;font-weight:700;color:var(--tape);background:var(--card);padding:0 0 0 4px}
.ll .home-wb-x{display:flex;gap:7px;margin-top:5px}
.ll .home-wb-x span{flex:1;font-size:11px;color:var(--muted);white-space:nowrap;overflow:visible}
.ll .home-wb-x span:last-child{text-align:right;direction:rtl}
.ll .home-hero-s{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;border-left:1px solid var(--line);padding:4px 0;min-width:0}
.ll .home-hero-s .disp{font-size:26px;line-height:1}
.ll.desk .home-cal .cal-grid{row-gap:4px}
.ll.desk .home-cal .cal-d{width:92%;justify-self:center;font-size:clamp(14px,1.25vw,18px)}
.ll.desk .home-cal>.card{padding:0 8%!important}
.ll .mb-txt{display:contents}
.ll .mbadge.blank{background:none}
.ll.desk .tally{grid-template-columns:repeat(auto-fit,minmax(0,1fr))}
.ll .ach-grid{display:flex;flex-direction:column;gap:12px}
.ll.desk .ach-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ll.desk .ach-grid>.card{margin:0}
.ll .md-wrap{display:grid;grid-template-columns:280px minmax(0,1fr);gap:24px;align-items:start}
.ll .md-side{position:sticky;top:84px;display:flex;flex-direction:column;gap:18px;max-height:calc(100vh - 100px);overflow-y:auto}
.ll .md-view{display:grid;grid-template-columns:40px 1fr;gap:4px 12px;align-items:center;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer;color:var(--ink);font:inherit;width:100%}
.ll .md-view.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.ll .md-view-ic{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--track);color:var(--ink)}
.ll .md-view-ic.gold{background:var(--accent,var(--tape));color:var(--on-accent,#18231E)}
.ll .md-view-t{display:flex;flex-direction:column;min-width:0}
.ll .md-view-t b{font-size:18px;line-height:1.15}
.ll .md-view.ach{grid-template-columns:40px 1fr auto}
.ll .md-pts{display:flex;flex-direction:column;align-items:flex-end;line-height:1.1}
.ll .md-pts b{font-size:24px}
.ll .md-pbar{grid-column:1 / -1;height:6px;border-radius:3px;background:var(--track);overflow:hidden;margin-top:8px}
.ll .md-pbar i{display:block;height:100%;background:var(--accent,var(--tape));border-radius:3px}
.ll .md-h{display:block;margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.ll .md-opt{display:flex;align-items:center;gap:10px;width:100%;padding:6px 10px;border-radius:8px;border:0;background:none;color:var(--ink);font:inherit;font-size:14px;cursor:pointer;text-align:left}
.ll .md-opt.muted{color:var(--muted)}
.ll .md-opt b{margin-left:auto;font-variant-numeric:tabular-nums}
.ll .md-opt:hover{background:var(--track)}
.ll .md-opt.on{background:var(--card);box-shadow:inset 0 0 0 1px var(--line);font-weight:700;color:var(--ink)}
.ll .md-opt.sel{background:var(--ink);color:var(--paper);font-weight:700}
.ll .md-dot{width:14px;height:14px;border-radius:50%;flex:none}.ll .md-dot.none{background:var(--track)}
.ll .md-sort{margin:0}
.ll .md-note{margin:0;line-height:1.45}
.ll .md-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ll .md-card{margin:0;padding:14px 16px}
.ll .md-card-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:10px}
.ll .md-card-h a{font-weight:800;font-size:16px;color:var(--ink);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .md-card-h a:hover{text-decoration:underline}
.ll .md-card-h .small{white-space:nowrap}
.ll .mrows{display:flex;flex-direction:column;gap:9px}
.ll .mrow{display:grid;grid-template-columns:30px 58px minmax(0,1fr) 112px;gap:10px;align-items:center}
.ll .mrow .mb-disc{width:30px;height:30px;margin:0}
.ll .mrow-n{font-size:14px;font-variant-numeric:tabular-nums}
.ll .mrow .mb-bar{width:100%;max-width:none;margin:0}
.ll .mrow-x{font-size:12px;color:var(--muted);text-align:right;white-space:nowrap}
@media (max-width:1100px){.ll .md-list{grid-template-columns:1fr}}
.ll .mbadge.tap{background:none;border:0;border-left:1px solid var(--line);font:inherit;color:inherit;cursor:pointer}
.ll .mbadge.tap:first-child{border-left:0}

.ll .mbadge.tap.open{background:var(--track)}
.ll .mbadge.tap:focus-visible{outline:2px solid var(--hold);outline-offset:-2px}
.ll .mbadges .mbadge.tap:first-child{border-radius:10px 0 0 10px}.ll .mbadges .mbadge.tap:last-child{border-radius:0 10px 10px 0}
.ll .mdetail{margin-top:8px;background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.ll .mdetail-h{display:flex;justify-content:space-between;align-items:baseline;font-size:15px}
.ll .mdetail-bar{height:8px;border-radius:4px;background:var(--track);overflow:hidden;margin:10px 0 6px}
.ll .mdetail-bar i{display:block;height:100%;border-radius:4px}
.ll .mdetail-n{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ll .mdetail-t{--tc:#888;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border:1.5px dashed var(--tc);border-radius:9px;position:relative;text-align:center;color:var(--ink)}
.ll .mdetail-t.t-Bronze{--tc:#9C5F2E}.ll .mdetail-t.t-Silver{--tc:#6A747C}.ll .mdetail-t.t-Gold{--tc:#8F6A0A}.ll .mdetail-t.t-Platinum{--tc:#4F7391}
.ll.dark .mdetail-t.t-Bronze{--tc:#B87440}.ll.dark .mdetail-t.t-Silver{--tc:#8B959D}.ll.dark .mdetail-t.t-Gold{--tc:#B8890F}.ll.dark .mdetail-t.t-Platinum{--tc:#6C93B5}
.ll .mdetail-t.got{background:var(--tc);color:#fff;border:1.5px solid transparent}

.ll .mdetail-t:not(.got) .small{color:var(--tc);font-weight:700}
.ll .mdetail-t:not(.got) b{color:var(--ink)}
.ll .mdetail-tiers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:14px}
.ll .mdetail-t.got.t-Bronze{background:#9C5F2E}.ll .mdetail-t.got.t-Silver{background:#6A747C}.ll .mdetail-t.got.t-Gold{background:#8F6A0A}.ll .mdetail-t.got.t-Platinum{background:#4F7391}
.ll .mdetail-t:not(.got) b.small{color:var(--ink)}
.ll .set-modal-bg{position:fixed;inset:0;z-index:60;background:rgba(8,12,10,.55);display:flex;align-items:flex-start;justify-content:center;padding:72px 24px 24px;animation:setfade .12s ease-out}
.ll .set-modal{position:relative;width:min(640px,100%);max-height:calc(100vh - 96px);overflow-y:auto;background:var(--paper);border:1px solid var(--line);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.35);padding:22px 24px 26px;overscroll-behavior:contain}
.ll .set-modal-x{position:sticky;top:0;float:right;z-index:2;margin:-6px -8px 0 8px;background:var(--paper)}

.ll .set-modal .cat-title{margin-top:0}
@keyframes setfade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.ll .set-modal-bg{animation:none}}
.ll .dm{position:relative;margin-left:auto}
.ll .dm-btn{display:block;padding:0;border:0;background:none;cursor:pointer;border-radius:50%;line-height:0}
.ll .dm-btn img{width:38px;height:38px;border-radius:50%;background:var(--paper);box-shadow:0 0 0 1px var(--line)}
.ll .dm-btn.open img,.ll .dm-btn:focus-visible img{box-shadow:0 0 0 2px var(--ink)}
.ll .dm-btn:focus-visible{outline:none}
.ll .dm-panel{position:absolute;right:0;top:calc(100% + 12px);z-index:70;width:340px;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 48px rgba(0,0,0,.3);padding:18px 18px 12px;animation:setfade .1s ease-out}
.ll .dm-panel::before{content:"";position:absolute;top:-7px;right:13px;width:12px;height:12px;background:var(--card);border-left:1px solid var(--line);border-top:1px solid var(--line);transform:rotate(45deg)}
.ll .dm-head{display:flex;gap:14px;align-items:center;padding-bottom:16px;border-bottom:1px solid var(--line)}
.ll .dm-head img{width:56px;height:56px;border-radius:14px;flex:none;background:var(--paper);box-shadow:0 0 0 1px var(--line)}
.ll .dm-head-t{min-width:0}
.ll .dm-head-t b{display:block;font-size:20px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .dm-stats{display:flex;font-size:13px;color:var(--muted);margin-top:4px;white-space:nowrap}
.ll .dm-stats span+span{border-left:1px solid var(--line);margin-left:10px;padding-left:10px}
.ll .dm-sec{padding:10px 0}
.ll .dm-item{display:block;padding:8px 10px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:15px}
.ll .dm-item:hover{background:var(--track)}
.ll .dm-item.on{font-weight:700}
.ll .dm-label{padding:12px 10px 4px;font-size:13px;color:var(--muted)}
.ll .dm-sub{margin-left:10px;padding-left:8px;border-left:1px solid var(--line)}
.ll .dm-sub .dm-item{font-size:14px;padding:6px 10px}
.ll .dm-foot{border-top:1px solid var(--line);padding-top:10px;display:flex}
.ll .dm-foot a{flex:1;padding:6px 10px;border-radius:8px;font-size:14px;color:var(--muted);text-decoration:none}
.ll .dm-foot a:hover{background:var(--track);color:var(--ink)}
.ll .plusbtn{width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);display:grid;place-items:center;cursor:pointer;flex:none;padding:0}
.ll .plusbtn svg{transition:transform .15s ease}
.ll .plusbtn.open{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.ll .plusbtn.open svg{transform:rotate(45deg)}
@media (prefers-reduced-motion:reduce){.ll .plusbtn svg{transition:none}}
.ll .wtbl{width:100%;border-collapse:collapse;font-size:14px;margin-top:8px}
.ll .wtbl th{text-align:left;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);padding:8px 10px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--paper)}
.ll .wtbl td{padding:9px 10px;border-bottom:1px solid var(--line)}
.ll .wtbl .num{text-align:right;font-variant-numeric:tabular-nums}
.ll .wtbl tbody tr:hover td{background:var(--card)}
.ll .wtbl .acts{text-align:right;white-space:nowrap;width:1%}
.ll .wtbl .acts .link{margin-left:10px}
.ll .wtbl .logrow.editw{border:0;padding:4px 0}
.ll.desk .home .me-headrow .home-hero{flex:0 1 640px;margin-left:auto;padding:12px 18px}
.ll.desk .home .me-headrow .home-ring{width:72px;height:72px}
.ll.desk .home .me-headrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr));gap:20px;align-items:center}
.ll.desk .home .me-headrow .home-hero{margin:0}
.ll .wtbl .stp-up{color:var(--tag-good);font-weight:700}
.ll .mm-src{margin-top:10px;font-size:13px}
.ll .mm-src th,.ll .mm-src td{padding:7px 6px}
.ll .mm-src th{background:var(--card)}
.ll .mm-src tfoot td{border-bottom:0;padding-top:9px}
.ll .mm-src tbody tr:hover td{background:none}
.ll .bar-row.tap{cursor:pointer;border-radius:6px}
.ll .bar-row.tap:hover .bar-l{text-decoration:underline}
.ll .mm-detail>p:first-child{font-size:20px;margin-top:8px}
.ll .mm-rt2{display:none}
@media (max-width:700px){.ll .mm-src .mm-rt{display:none}}
.ll .me-pair>section.card{display:flex;flex-direction:column}
.ll .me-pair>section.card>.wbtns{margin-top:auto;padding-top:12px}
.ll .me-pair .card-head{min-height:34px;align-items:center}
.ll .modal-head{position:sticky;top:-22px;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--paper);margin:-22px -24px 10px;padding:16px 24px 10px}
.ll .modal-head .cat-title{margin:0}
.ll .modal-head.bare{position:sticky;top:0;float:right;margin:-6px -8px 0 8px;padding:0;background:var(--paper)}
.ll .set-modal .cat-title+.page-title,.ll .set-modal .cat-title~* .page-title{display:none}
.ll .set-modal .dup-title{display:none}
.ll .set-modal .dup-title+*{border-top:0;padding-top:0}
.ll .ttl-edit{display:inline-flex;align-items:center;gap:10px}
.ll .iconbtn.sm{width:32px;height:32px;border-radius:8px}
.ll .ttl-inp{font:inherit;color:inherit;background:var(--card);border:1.5px solid var(--line);border-radius:8px;padding:0 8px;margin:-3px -10px;width:calc(100% + 20px);max-width:100%;letter-spacing:inherit}
.ll .ttl-inp:focus{outline:none;border-color:var(--ink)}
.ll .modal-head .cat-title{flex:1;min-width:0}
.ll .act-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.ll .act-head h2{margin:0}
.ll .act-nav{display:flex;align-items:center;gap:10px}
.ll .act-range{min-width:84px;text-align:center;font-weight:700}
.ll .act-nav .iconbtn:disabled{opacity:.35;cursor:default}
.ll .act-grid{display:grid;grid-template-columns:34px 1fr;gap:6px 8px}
.ll .act-months{grid-column:2;position:relative;height:16px;font-size:12px;color:var(--muted)}
.ll .act-months span{position:absolute;top:0;white-space:nowrap}
.ll .act-dows{display:grid;grid-template-rows:repeat(7,1fr);gap:3px;font-size:11.5px;color:var(--muted);align-items:center}
.ll .act-cells{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,auto);grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:3px;min-width:0}
.ll .act-c{display:block;aspect-ratio:1;width:100%;border-radius:50%;background:var(--track);border:0;padding:0;position:relative;cursor:pointer}
.ll .act-c.out{background:none;cursor:default}
.ll .act-c.future{cursor:default;opacity:.55}
.ll .act-c.lift{background:var(--solid)}
.ll .act-c.run{background:none;border:2px solid var(--solid)}
.ll .act-c.both{background:var(--solid);border:2px solid var(--solid);padding:1.5px;background-clip:content-box}
.ll .act-c.vac{background:none}
.ll .act-c.vac::before{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from -14deg,var(--muted) 0 28deg,transparent 28deg 45deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1.5px))}
.ll .act-c.stepgoal::after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:var(--steps,#3FA46A)}
.ll .act-c.hov::before,.ll .act-c.hov.vac::before,.ll .act-c.inmon::before,.ll .act-c.inmon.vac::before{content:"";position:absolute;inset:0;border-radius:50%;background:none;-webkit-mask:none;mask:none;box-shadow:inset 0 0 0 1.5px var(--tape)}
.ll .act-c:focus-visible{outline:2px solid var(--tape);outline-offset:1px}
.ll .act-foot{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 14px;margin-top:12px;font-size:14px;color:var(--muted);min-height:22px}
.ll .act-foot b{color:var(--ink)}
.ll .act-t{color:var(--ink);font-weight:800;padding-right:14px;border-right:1px solid var(--line)}
.ll .act-legend{margin-left:auto;display:flex;gap:12px;font-size:12px;align-items:center}
.ll .act-legend span{display:inline-flex;align-items:center;gap:5px}
.ll .act-legend .act-c{width:11px;height:11px;cursor:default}
.ll .act-legend .act-c.both{border-width:1.5px;padding:1px}.ll .act-legend .act-c.run{border-width:1.5px}
.ll .act-stepkey{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--steps,#3FA46A)}
.ll .act-foot{font-variant-numeric:tabular-nums}
.ll .act-foot .act-t{min-width:178px}
.ll .act-f1{min-width:118px}
.ll .act-f2{min-width:104px}
.ll .act-f3{min-width:112px}
.ll .act-f4{min-width:130px}
.ll .home-spread.sm{grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:4px 0 14px}.ll .home-spread.sm .home-sp{padding:10px 12px;font-size:13px}.ll .home-spread.sm .home-sp .disp{font-size:28px}.ll .card h3.home-cm-h{margin:0 0 6px;font-size:13px;font-family:inherit;font-weight:600;text-transform:none;letter-spacing:0}
.ll .rt-wrap{grid-template-columns:260px minmax(0,1fr)}
.ll .rt-side{gap:16px}
.ll .rt-sh{display:flex;justify-content:space-between;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:0 2px 6px}
.ll .rt-sh span+span{text-transform:none;letter-spacing:0;font-weight:500}
.ll .rt-slist{display:flex;flex-direction:column;gap:6px}
.ll .rt-srow{display:flex;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;position:relative}
.ll .rt-srow.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.ll .rt-srow.lifted{z-index:2;box-shadow:0 8px 20px rgba(0,0,0,.18)}
.ll .rt-grip{width:26px;align-self:stretch;display:grid;place-items:center;color:var(--muted);cursor:grab;touch-action:none;flex:none;padding-left:4px}
.ll span.rt-grip:empty{cursor:default}
.ll .rt-sbtn{flex:1;display:flex;align-items:center;gap:10px;padding:10px 12px 10px 2px;color:var(--ink);text-decoration:none;min-width:0}
.ll .rt-num{width:24px;height:24px;border-radius:50%;background:var(--track);display:grid;place-items:center;font-size:12px;font-weight:800;flex:none}
.ll .rt-srow.on .rt-num{background:var(--ink);color:var(--paper)}
.ll .rt-st{display:flex;flex-direction:column;min-width:0}
.ll .rt-st b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .rt-empty{margin:4px 2px}
.ll .rt-main{display:flex;flex-direction:column;gap:18px;min-width:0}
.ll .rt-head{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px}
.ll .rt-title{font-size:34px;margin:0;line-height:1.1}
.ll input.rt-title{max-width:420px}
.ll .rt-head-r{display:flex;align-items:center;gap:18px}
.ll .rt-rot{display:flex;align-items:center;gap:10px;font-weight:600;font-size:14px}
.ll .rt-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.ll .rt-stat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;display:flex;flex-direction:column;gap:2px}
.ll .rt-stat b{font-size:26px;line-height:1.1}
.ll .rt-grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
.ll .rt-grid>.card,.ll .rt-aside>.card{margin:0}
.ll .rt-aside{display:flex;flex-direction:column;gap:20px}
.ll .rt-excard .card-head{margin-bottom:8px}
.ll .rt-cols,.ll .rt-exbtn{display:grid;grid-template-columns:minmax(0,1.8fr) 84px minmax(0,1.25fr) minmax(0,1.05fr) 20px;gap:14px;align-items:center}
.ll .rt-cols{padding:0 12px 6px 38px;font-weight:600;font-size:12px}
.ll .rt-exlist{border:1px solid var(--line);border-radius:12px}
.ll .rt-ex{border-top:1px solid var(--line);background:var(--card);position:relative}
.ll .rt-ex:first-child{border-top:0;border-radius:12px 12px 0 0}
.ll .rt-ex:last-child{border-radius:0 0 12px 12px}
.ll .rt-ex:only-child{border-radius:12px}
.ll .rt-ex.lifted{z-index:2;box-shadow:0 8px 20px rgba(0,0,0,.18)}
.ll .rt-exrow{display:flex;align-items:stretch}
.ll .rt-exrow .rt-grip{width:38px;padding-left:0}
.ll .rt-exbtn{flex:1;padding:11px 12px 11px 0;border:0;background:none;text-align:left;cursor:pointer;color:var(--ink);font:inherit;font-size:14px;min-width:0}
.ll .rt-exbtn>span{display:flex;flex-direction:column;gap:2px;min-width:0}
.ll .rt-c-nm b{font-size:15px}
.ll .rt-c-goal{align-items:flex-start}.ll .rt-c-goal .goalchip{max-width:100%;overflow:hidden;text-overflow:ellipsis}
.ll .rt-chev{color:var(--muted);transition:transform .15s}
.ll .rt-ex.open .rt-chev{transform:rotate(180deg)}
.ll .rt-ex.open .rt-exrow{border-bottom:1px solid var(--line)}
.ll .rt-ex .rx-body{padding:14px 16px 16px 38px}
.ll .rt-note{margin:2px 0 10px}
.ll .rt-mus{display:grid;grid-template-columns:84px 1fr 32px;gap:10px;align-items:center;font-size:14px;padding:4px 0}
.ll .rt-mus b{text-align:right;font-variant-numeric:tabular-nums}
.ll .rt-mbar{height:8px;border-radius:4px;background:var(--track);overflow:hidden}
.ll .rt-mbar i{display:block;height:100%;background:var(--ink);border-radius:4px}
.ll.desk .sheet{top:7vh;bottom:7vh;border-radius:18px;padding-bottom:0;box-shadow:0 12px 40px rgba(0,0,0,.3)}
@media (max-width:1100px){.ll .rt-grid{grid-template-columns:1fr}.ll .rt-stats{grid-template-columns:repeat(3,minmax(0,1fr))}}
.ll .exd-wrap{grid-template-columns:260px minmax(0,1fr)}
.ll .exd-wrap .md-side>div{display:flex;flex-direction:column}
.ll .exd-main{display:flex;flex-direction:column;gap:20px;min-width:0}
.ll .exd-card{margin:0}
.ll .exd-card .card-head{margin-bottom:8px;align-items:baseline}
.ll .exd-cols,.ll .exd-row{display:grid;grid-template-columns:minmax(0,1.7fr) 96px minmax(0,1.1fr) minmax(0,1.4fr) 92px 16px;gap:14px;align-items:center}
.ll .exd-cols{padding:0 14px 6px;font-weight:600;font-size:12px}
.ll .exd-list{border:1px solid var(--line);border-radius:12px;overflow:hidden}
.ll .exd-row{padding:10px 14px;border-top:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:14px;background:var(--card)}
.ll .exd-row:first-child{border-top:0}
.ll .exd-row:hover{background:var(--track)}
.ll .exd-row>span{min-width:0}
.ll .exd-nm,.ll .exd-last{display:flex;flex-direction:column;gap:2px}
.ll .exd-nm b{font-size:15px}
.ll .exd-rts{display:flex;flex-wrap:wrap;gap:4px}
.ll .exd-chip{font-size:12px;font-weight:700;padding:2px 8px;border-radius:6px;background:var(--track);white-space:nowrap}
.ll .exd-row:hover .exd-chip{background:var(--card)}
.ll .exd-meds{display:flex;gap:5px}
.ll .exd-md{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#fff;flex:none}
.ll .exd-md.none{background:var(--track);color:var(--muted)}
.ll .exd-chev{color:var(--muted)}
.ll .md-side{scrollbar-width:none;overscroll-behavior:contain;padding:2px;margin:-2px;overflow-x:hidden}
.ll .md-side::-webkit-scrollbar{display:none}
.ll .rx-left{gap:8px}
.ll .btn.frz-on{background:var(--hold);border-color:var(--hold);color:var(--paper)}
.ll .rx-actions{align-items:center}.ll .rx-actions .btn{height:34px;padding-top:0;padding-bottom:0}
.ll .set-modal.wide{width:min(920px,100%)}
.ll .set-modal.wide>.stack>.card:first-child{margin-top:0}
.ll .act-mon{position:absolute;top:-2px;background:none;border:0;padding:1px 4px;margin-left:-4px;border-radius:5px;font:inherit;font-size:12px;color:var(--muted);cursor:pointer;white-space:nowrap}
.ll .act-mon:hover,.ll .act-mon.on{color:var(--ink);font-weight:700}
.ll .act-mon[aria-pressed="true"]{background:var(--track)}

.ll .act-months{height:18px}
.ll .cal-d.vac.today{box-shadow:none}.ll .cal-d.vac.today::before{background:repeating-conic-gradient(from -14deg,var(--tape) 0 28deg,transparent 28deg 45deg)}
.ll .home-ms h2{margin-top:0}
.ll .home-ms-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.ll .home-ms-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.ll .home-ms-h h2{margin-top:0}
.ll .home-ms-t{border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}
.ll .home-ms-t b{font-size:26px;line-height:1.1}
.ll .home-ms-t .small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .home-mb .home-wb-col{position:relative;flex-direction:column;justify-content:flex-end;align-items:center;background:none;border:0;padding:0;cursor:pointer;font:inherit}
.ll .home-mb .home-wb-col i{background:var(--mb-bar,var(--knob));transition:background .12s}
.ll .home-mb .home-wb-col:hover i:not(.cur){background:var(--mb-hover,var(--muted))}
.ll .home-mb .home-wb-col.sel i:not(.cur){background:var(--solid)}
.ll .home-mb .home-wb-col i.cur{background:linear-gradient(90deg,var(--muted) 60%,transparent 0) top left/10px 1.5px repeat-x,linear-gradient(90deg,var(--muted) 60%,transparent 0) bottom left/10px 1.5px repeat-x,linear-gradient(0deg,var(--muted) 60%,transparent 0) top left/1.5px 10px repeat-y,linear-gradient(0deg,var(--muted) 60%,transparent 0) top right/1.5px 10px repeat-y}
.ll .home-mb .home-wb-col.sel i.cur{background:linear-gradient(90deg,var(--solid) 60%,transparent 0) top left/10px 1.5px repeat-x,linear-gradient(90deg,var(--solid) 60%,transparent 0) bottom left/10px 1.5px repeat-x,linear-gradient(0deg,var(--solid) 60%,transparent 0) top left/1.5px 10px repeat-y,linear-gradient(0deg,var(--solid) 60%,transparent 0) top right/1.5px 10px repeat-y}
.ll .home-mb-n{font-size:12px;font-weight:700;color:var(--muted);margin-bottom:3px;line-height:1}
.ll .home-mb .sel .home-mb-n{color:var(--ink)}
.ll .home-mb .home-wb-x span{text-align:center}
.ll .home-mb .home-wb-x span:last-child{direction:ltr;text-align:center}
.ll .home-mb .home-wb-x span.on{color:var(--ink);font-weight:700}
.ll .home-mb .home-wb-col:focus-visible{outline:2px solid var(--tape);outline-offset:2px;border-radius:4px}
.ll .home-ms-vac{margin:6px 2px 0;text-align:right}
.ll .setrow>.muted{white-space:nowrap}
.ll .vac-mark{display:inline-block;width:.62em;height:.62em;margin-left:.3em;vertical-align:.08em;border-radius:50%;background:repeating-conic-gradient(from -14deg,var(--muted) 0 28deg,transparent 28deg 45deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px))}
.ll .stat{position:relative}
.ll .vac-mark.corner{position:absolute;top:8px;right:8px;margin:0;width:11px;height:11px}
.ll .home-ring.vac{position:relative;background:radial-gradient(closest-side,var(--paper) calc(100% - 9px),transparent calc(100% - 8px)),conic-gradient(var(--ink) var(--p),transparent 0)}.ll .home-ring.vac::before{content:"";position:absolute;inset:2.5px;border-radius:50%;background:repeating-conic-gradient(from -7deg,var(--muted) 0 14deg,transparent 14deg 22.5deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px))}.ll .home-ring span{position:relative}
.ll .stat.stp-hit{background:var(--steps-bar,var(--up));border-color:var(--steps-bar,var(--up))}.ll .stat.stp-hit,.ll .stat.stp-hit .muted{color:var(--on-status)}
.ll.dark .stp-bar.partial.hit{background:var(--steps-bar,#3FA46A)}
.ll,.ll *{-webkit-tap-highlight-color:transparent}
.ll button.stp-col{background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer;align-self:stretch}
.ll button.stp-col:disabled{cursor:default}
.ll .stp-chart.picking .stp-col:not(.sel) .stp-bar{opacity:.4}
.ll button.stp-col:focus-visible{outline:2px solid var(--tape);outline-offset:2px;border-radius:4px}
.ll .pg{display:flex;flex-direction:column;gap:6px}
.ll .pg-cur,.ll .pg-row{display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:9px 10px 9px 12px;min-height:52px}
.ll .pg-cur{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.ll .pg-row{flex-wrap:wrap}
.ll .pg-nm{flex:1;display:flex;flex-direction:column;min-width:0;text-align:left}
.ll .pg-nm b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .pg-nmbtn{background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.ll .pg-acts{display:flex;gap:6px}
.ll .pg-acts .btn{height:30px;padding:0 10px}
.ll .pg-inp{flex:1;height:34px}
.ll .pg-new{margin-top:2px}
.ll .pg-card .rt-sh{margin-top:0}
.ll .pg-blurb{margin:-4px 0 0}
.ll .rt-side>.pg{padding-bottom:12px;border-bottom:1px solid var(--line)}
.ll .pg-ov{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-decoration:none;font-weight:600;font-size:14px;flex-wrap:wrap}
.ll .pg-ov span:first-child{flex:1}
.ll .pg-ov .small{order:3;width:100%;font-weight:400;margin-top:-2px}
.ll .pov{min-width:0}
.ll .pov-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.ll .pov-title{margin:0}
.ll .pov-wk{display:flex;flex-direction:column;gap:2px}
.ll .pov-wk .seg{margin:0;width:200px}
.ll .pov-progs{margin:14px 0 4px}
.ll .pov-stats{margin:12px 0 2px;font-weight:600;min-height:1.45em}.ll .pov-note{margin:0 0 12px}@media (max-width:600px){.ll .pov-stats{min-height:2.9em}}
.ll .pov-cols,.ll .pov-row{display:grid;grid-template-columns:90px minmax(0,1fr) 110px 70px;gap:12px;align-items:center}
.ll .pov-cols{font-weight:600;font-size:12px;margin-bottom:4px}
.ll .pov-cols span:nth-child(2){visibility:hidden}
.ll .pov-bars{display:flex;flex-direction:column;gap:8px}
.ll .pov-row .bar-l,.ll .pov-row .bar-v{width:auto}
.ll .pov-row .bar-track{position:relative}
.ll .pov-cmp{position:absolute;top:-3px;bottom:-3px;width:0;border-left:2px dashed var(--ink);margin-left:-1px}
.ll .pov-x{font-variant-numeric:tabular-nums;text-align:right}
@media (max-width:600px){.ll .pov-cols,.ll .pov-row{grid-template-columns:72px minmax(0,1fr) 84px 36px;gap:8px}.ll .pov-row .goalr{display:none}.ll .pov-cols span:nth-child(4){font-size:0}.ll .pov-cols span:nth-child(4)::after{content:"/wk";font-size:12px}}
.ll .md-side.rt-side{position:static;max-height:none;overflow:visible;align-self:start}
.ll .dbr{margin:14px 0 6px;display:flex;flex-direction:column;gap:8px}
.ll .dbr-head{display:flex;justify-content:space-between;align-items:center}
.ll .dbr-head .field-l{font-size:13px;font-weight:600}
.ll .dbr-chips{display:flex;flex-wrap:wrap;gap:6px}
.ll .dbr-chip{min-width:44px;padding:6px 0;border-radius:var(--r-sm,8px);border:1px solid var(--line);background:transparent;color:var(--ink-2,var(--ink));font:inherit;font-size:13px;font-variant-numeric:tabular-nums;cursor:pointer}
.ll .dbr-chip.on{background:var(--accent,var(--ink));border-color:var(--accent,var(--ink));color:var(--on-accent,var(--paper));font-weight:600}
.ll .dbr-add{display:flex;gap:8px}
.ll .dbr-add .inp{flex:1;min-width:0}

/* Dashboard */
.ll .dash-row{display:grid;gap:20px;align-items:stretch}
.ll .dash-slot{container-type:inline-size;min-width:0;display:flex;flex-direction:column}
.ll .dash-slot>*{margin:0;flex:1 1 auto}
.ll .dash-slot>section.card:not(.home-cal){display:flex;flex-direction:column}
.ll .dash-slot>section.card>.wbtns{margin-top:auto;padding-top:12px}
.ll .dash-slot .card-head{min-height:34px;align-items:center}
.ll .dash-slot>.stack{display:flex;flex-direction:column}
.ll .dash-slot>.stack>.card{flex:1;margin:0}
@media (max-width:900px){.ll .dash-row{grid-template-columns:minmax(0,1fr)!important}}
.ll .dash-custom{align-self:center;display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:var(--muted);font:inherit;font-size:14px;font-weight:600;padding:8px 12px;cursor:pointer;border-radius:8px}
.ll .dash-custom:hover{color:var(--ink);background:var(--line)}
.ll .dash-edit-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.ll .dash-edit-head h2{margin:0 0 4px;font-size:30px}
.ll .dash-edit-head p{margin:0}
.ll .dash-edit-acts{display:flex;gap:8px}
.ll .dash-group{position:relative;background:color-mix(in srgb,var(--line) 70%,transparent);border-radius:calc(var(--r,12px) + 6px);padding:0 12px 12px}
.ll .dash-group.dragging{opacity:.45}
.ll .dash-group.drop-before::before,.ll .dash-group.drop-after::after{content:"";position:absolute;left:0;right:0;height:4px;border-radius:2px;background:var(--accent,var(--ink))}
.ll .dash-group.drop-before::before{top:-12px}
.ll .dash-group.drop-after::after{bottom:-12px}
.ll .dash-gbar,.ll .dash-fbar{position:relative;display:flex;align-items:center;gap:6px;min-height:46px;cursor:grab;user-select:none}
.ll .dash-gbar:active,.ll .dash-fbar:active{cursor:grabbing}
.ll .dash-grip{display:inline-flex;color:var(--muted);padding:4px}
.ll .dash-tb{display:inline-flex;align-items:center;gap:6px;background:none;border:0;border-radius:8px;color:var(--ink);font:inherit;font-size:14px;padding:6px 10px;cursor:pointer}
.ll .dash-tb:hover,.ll .dash-tb.on{background:var(--card)}
.ll .dash-tb.icon{padding:6px}
.ll .dash-tb:disabled{opacity:.3;cursor:default;background:none}
.ll .dash-move{display:inline-flex}
.ll .dash-rm{margin-left:auto;color:var(--muted)}
.ll .dash-rm:hover{color:var(--down)}
.ll .dash-frame{display:flex;flex-direction:column;min-width:0;background:color-mix(in srgb,var(--card) 55%,transparent);border:2px solid transparent;border-radius:calc(var(--r,12px) + 4px);padding:0 10px 10px;transition:border-color .12s}
.ll .dash-frame.over,.ll .dash-empty.over{border-color:var(--accent,var(--ink))}
.ll .dash-frame.dragging{opacity:.4}
.ll .dash-fname{font-size:13px;font-weight:600;color:var(--muted)}
.ll .dash-frame .dash-slot{flex:1;pointer-events:none}
.ll .dash-empty{min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:2px dashed var(--muted);border-radius:calc(var(--r,12px) + 4px);background:transparent;color:var(--muted);font:inherit;font-weight:600;cursor:pointer;margin-top:46px}
.ll .dash-empty:hover{color:var(--ink);border-color:var(--ink);background:color-mix(in srgb,var(--card) 50%,transparent)}
.ll .dash-addrow{align-self:stretch;display:flex;align-items:center;justify-content:center;gap:6px;min-height:56px;border:2px dashed var(--line);border-radius:calc(var(--r,12px) + 6px);background:none;color:var(--muted);font:inherit;font-weight:600;cursor:pointer}
.ll .dash-addrow:hover{color:var(--ink);border-color:var(--muted)}
.ll .dl-menu{position:absolute;top:44px;left:24px;z-index:30;width:min(440px,calc(100vw - 48px));background:var(--paper);border:1px solid var(--line);border-radius:14px;box-shadow:0 16px 40px rgba(0,0,0,.25);padding:16px 18px 18px;cursor:default}
.ll .dl-menu h3{margin:0 0 6px;font-size:16px}
.ll .dl-menu p{margin:0 0 10px}
.ll .dl-addrow{display:grid;grid-template-columns:1fr 1fr;margin-bottom:16px;border-bottom:1px solid var(--line);padding-bottom:12px}
.ll .dl-addrow button{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:none;border:0;color:var(--ink);font:inherit;font-size:14px;padding:8px;border-radius:8px;cursor:pointer}
.ll .dl-addrow button+button{border-left:1px solid var(--line);border-radius:0 8px 8px 0}
.ll .dl-addrow button:hover{background:var(--card)}
.ll .dl-groups{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;grid-template-rows:auto auto}
.ll .dl-group{display:flex;flex-direction:column;gap:8px}
.ll .dl-group:nth-child(2){grid-row:span 2}
.ll .dl-gl{font-size:13px;font-weight:700}
.ll .dl-opt{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--card);cursor:pointer}
.ll .dl-opt:hover{border-color:var(--muted)}
.ll .dl-opt.on{border-color:var(--accent,var(--ink));box-shadow:0 0 0 1px var(--accent,var(--ink))}
.ll .dl-pic{flex:1;display:grid;gap:4px;padding:5px;border-radius:6px;background:var(--line)}
.ll .dl-pic i{height:22px;border-radius:4px;background:var(--paper);border:1.5px solid var(--muted)}
.ll .dl-opt.on .dl-pic i{border-color:var(--accent,var(--ink))}
.ll .dl-radio{width:18px;height:18px;border-radius:50%;border:2px solid var(--line);flex:none}
.ll .dl-opt.on .dl-radio{border-color:var(--accent,var(--ink));background:radial-gradient(circle,var(--accent,var(--ink)) 0 4px,transparent 5px)}
.ll .aw{display:grid;grid-template-columns:200px minmax(0,1fr);gap:20px}
.ll .aw-list{display:flex;flex-direction:column;gap:2px;border-right:1px solid var(--line);padding-right:14px}
.ll .aw-item{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:none;border:0;border-radius:8px;padding:9px 10px;color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
.ll .aw-item:hover{background:var(--card)}
.ll .aw-item.on{background:var(--card);font-weight:700;box-shadow:inset 3px 0 0 var(--accent,var(--ink))}
.ll .aw-tag{font-size:11px;font-weight:500;color:var(--muted)}
.ll .aw-main h3{margin:0 0 4px;font-size:22px}
.ll .aw-main>p{margin:0 0 14px}
.ll .aw-prev{max-height:380px;overflow:hidden;border-radius:12px;background:var(--line);padding:14px;pointer-events:none;-webkit-mask-image:linear-gradient(#000 85%,transparent);mask-image:linear-gradient(#000 85%,transparent)}
.ll .aw-go{width:100%;margin-top:14px;justify-content:space-between}
/* Widgets adapt to the width of their slot */
@container (max-width:780px){
.ll .dash-slot .home-cal{grid-template-columns:minmax(0,1fr);align-content:start}
.ll.desk .dash-slot .me-fat{grid-template-columns:minmax(0,1fr)}
}
@container (max-width:520px){
.ll .dash-slot .act-foot .act-t{min-width:0;flex:1 0 100%}
.ll .dash-slot .act-legend{margin-left:0;flex-wrap:wrap;gap:4px 12px;flex:1 0 100%}
.ll .dash-slot .act-legend span{white-space:nowrap}
.ll .dash-slot .home-spread.sm{gap:6px}
.ll .dash-slot .home-spread.sm .home-sp{padding:8px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .dash-slot .home-spread.sm .home-sp .disp{font-size:22px}
.ll .dash-slot .home-cm{grid-template-columns:34px minmax(0,1fr) auto 24px;row-gap:6px}
.ll .dash-slot .home-cm>:first-child{grid-row:1/3}
.ll .dash-slot .home-cm-t{grid-column:2;grid-row:1}
.ll .dash-slot .home-cm-v{grid-column:3;grid-row:1}
.ll .dash-slot .home-cm>:last-child{grid-column:4;grid-row:1}
.ll .dash-slot .home-bar{grid-column:2/5;grid-row:2}
.ll .dash-slot .home-ms-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.ll .dash-slot .act-grid{grid-template-columns:24px 1fr;gap:4px 4px}
}
.ll .gpre{display:flex;flex-direction:column;gap:6px;margin-top:14px}
.ll .hist-metric{margin:0 0 4px;font-weight:600}
.ll .hist-range{margin:8px 0 4px}
.ll .hist-empty{text-align:center;margin:8px 0 -24px}
.ll .pg-acts .btn{width:70px;padding-left:0;padding-right:0;justify-content:center;white-space:nowrap}
.ll .pg-nm>*{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .mm-figs,.ll .mm-legend{-webkit-user-select:none;user-select:none}
.ll .acct-form{display:flex;flex-direction:column;align-items:stretch;gap:6px;margin-top:4px}
.ll .acct-form > .btn{align-self:flex-start}
.ll .acct-form .link{align-self:flex-start}
.ll .acct-form .row{margin-top:6px}
.ll .acct-form > p.small:first-child{margin-top:6px}
.ll .acct-code{letter-spacing:.3em;font-size:20px;max-width:180px}
.ll .acct-providers{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.ll .acct-providers .btn{justify-content:center;gap:8px;width:100%;max-width:320px}
.ll .acct-apple{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.ll .acct-or{margin:4px 0 0}
.wel{position:fixed;inset:0;z-index:50;background:#18231E;color:#E9EEEA;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 24px) 28px calc(env(safe-area-inset-bottom) + 32px);overflow-y:auto;font-family:var(--body-font,"Noto Sans",ui-sans-serif,system-ui,-apple-system,sans-serif)}
.wel-top{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:24px 0}
.wel-logo{width:96px;height:96px;border-radius:22px;background:#0F1512;border:1px solid #2C3832;display:flex;align-items:center;justify-content:center}
.wel-h{margin:0;font-family:var(--disp-font,"Avenir Next Condensed","Arial Narrow","Roboto Condensed",sans-serif);font-weight:800;font-size:44px;line-height:1;letter-spacing:-.5px}
.wel-tag{margin:0;font-size:17px;line-height:1.45;color:#B9C2BB;max-width:280px}
.wel-free{margin:4px 0 0;font-size:13px;color:#9AA8A0}
.wel-acts{flex-shrink:0;display:flex;flex-direction:column;justify-content:flex-end;gap:12px;width:100%;max-width:400px;min-height:250px;margin:0 auto}
.wel-btn{display:flex;align-items:center;justify-content:center;gap:10px;height:52px;border-radius:12px;background:transparent;border:1px solid #41504A;color:#E9EEEA;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.wel-btn.wel-apple{background:#FFFFFF;border-color:#FFFFFF;color:#000000}
.wel-btn:disabled{opacity:.5;cursor:default}
.wel-link{display:flex;align-items:center;justify-content:center;min-height:44px;background:none;border:0;color:#B9C2BB;font:inherit;font-size:15px;font-weight:600;text-decoration:underline;cursor:pointer}
.wel-demo{margin-top:6px}
.wel-form{display:flex;flex-direction:column;gap:12px}
.wel-label{font-size:13px;font-weight:600;color:#B9C2BB}
.wel-form .wel-label{margin-bottom:-6px}
.wel-inp{height:52px;box-sizing:border-box;border-radius:12px;border:1px solid #41504A;background:#0F1512;color:#E9EEEA;padding:0 14px;font:inherit;font-size:17px}
.wel-inp::placeholder{color:#6E7C74}
.wel-code{letter-spacing:.3em;text-align:center;font-size:22px}
.wel-note{margin:0;font-size:15px;line-height:1.5;color:#E9EEEA;text-align:center}
.wel-err{min-height:21px;margin:0;text-align:center;font-size:14px;font-weight:600;color:#F28B79}
.ll .demo-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;margin-bottom:12px;border-radius:12px;background:var(--solid);color:var(--on-solid);font-size:14px}
.ll .demo-bar b{font-weight:700}
.ll .demo-bar .btn{background:#F4C20D;border-color:#F4C20D;color:#18231E;flex:none}
.ll .set-acct{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:var(--r,12px);padding:14px;color:var(--ink);cursor:pointer;font:inherit}
.ll .set-acct img{width:56px;height:56px;border-radius:14px;flex:none}
.ll .set-acct-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ll .set-acct-n{font-weight:700;font-size:18px}
.ll .set-acct-e{font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .set-acct-s{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--up)}
.ll .set-acct-s.bad{color:var(--down)}
.ll .set-trial{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--solid);color:var(--on-solid);border:0;border-radius:var(--r,12px);padding:13px 14px;cursor:pointer;font:inherit}
.ll .set-trial-t{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.ll .set-trial-t b{font-size:15px}
.ll .set-trial-t span{font-size:13px;opacity:.8}
.ll .set-trial-cta{flex:none;padding:8px 12px;border-radius:8px;background:#F4C20D;color:#18231E;font-weight:700;font-size:13px}
.ll .set-grp{display:flex;flex-direction:column;gap:6px}
.ll .set-grp-h{margin:4px 12px 0;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.ll .menurow .menu-v{margin-left:auto;font-size:13px;color:var(--muted);white-space:nowrap}
.ll .menurow.danger .menu-t{color:var(--down)}
.ll .set-modal .sub-title{display:none}
.ll .sub-trial{background:var(--solid);color:var(--on-solid);border-color:var(--solid);display:flex;flex-direction:column;gap:10px}
.ll .sub-trial p{margin:0;opacity:.8;line-height:1.5}
.ll .sub-trial-top{display:flex;justify-content:space-between;align-items:baseline;font-size:17px}
.ll .sub-left{font-size:14px;font-weight:700;color:#F4C20D}
.ll.dark .sub-left{color:#8A6A00}
.ll .sub-bar{height:8px;border-radius:4px;background:rgba(127,127,127,.35);overflow:hidden}
.ll .sub-bar div{height:100%;border-radius:4px;background:#F4C20D}
.ll .sub-h{margin:6px 4px 0;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.ll .sub-plans{display:flex;flex-direction:column;gap:10px}
.ll .sub-plan{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:15px;border-radius:var(--r,12px);background:var(--card);border:1px solid var(--line);color:var(--ink);font:inherit;cursor:pointer}
.ll .sub-plan.on{border:2px solid var(--ink);padding:14px}
.ll .sub-dot{width:22px;height:22px;flex:none;box-sizing:border-box;border-radius:50%;border:2px solid var(--muted)}
.ll .sub-plan.on .sub-dot{border:7px solid var(--ink)}
.ll .sub-txt{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.ll .sub-name{display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px}
.ll .sub-badge{padding:2px 8px;border-radius:6px;background:#F4C20D;color:#18231E;font-size:11px;font-weight:700}
.ll .sub-price{font-weight:700;font-size:17px;white-space:nowrap}
.ll .sub-buy{height:52px;font-size:16px}
.ll .sub-perks{list-style:none;margin:0;padding:0 4px;display:flex;flex-direction:column;gap:6px;font-size:14px}
.ll .sub-perks li{display:flex;gap:8px}
.ll .sub-check{color:var(--up);font-weight:700}
.ll .sub-links{display:flex;justify-content:center;gap:24px}
.ll .sub-links .link{min-height:44px;font-size:14px;font-weight:600}
.ll .sub-fine{text-align:center;font-size:11px;margin:0 8px;line-height:1.5}
.ll .acct-who{display:flex;flex-direction:column;gap:2px}
.ll .acct-via{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.ll .acct-email{font-size:16px;font-weight:700;overflow-wrap:anywhere}
.ll .acct-status{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;background:var(--done-bg);color:var(--ink);font-size:14px;font-weight:600}
.ll .acct-status.bad{background:var(--notice-bg)}
.ll .acct-btns{display:flex;gap:8px}
.ll .acct-btns .btn{flex:1}
.ll .setup{min-height:100vh;box-sizing:border-box;background:var(--paper);color:var(--ink);padding:calc(env(safe-area-inset-top) + 28px) 16px calc(env(safe-area-inset-bottom) + 32px)}
.ll .setup-in{max-width:520px;margin:0 auto}
.ll .setup-head{display:flex;flex-direction:column;gap:6px;margin:0 2px 4px}
.ll .setup-head h1{margin:0;font-size:32px;line-height:1.1}
.ll .setup-head p{margin:0;font-size:15px;line-height:1.5}
.ll .setup .card h2{margin:0}
.ll .setup-lvls{display:flex;flex-direction:column;gap:10px}
.ll .setup-go{height:52px;font-size:16px;width:100%;margin-top:4px}
.ll .demo-lock p{margin:0}
.ll .rt-main > .demo-lock{margin-bottom:12px}
.ll [hidden]{display:none!important}
.ll .rx-main:disabled,.ll .rt-exbtn:disabled{cursor:default;opacity:1;color:inherit}
.ll .rx-head > .rx-main:first-child{padding-left:14px}
.ll .rt-exbtn:disabled .rt-chev,.ll .rt-exbtn:disabled > svg:last-child{visibility:hidden}
.wel-h2{margin:0 0 2px;font-size:20px;font-weight:700;text-align:center}
.wel-pwrow{position:relative;display:flex}
.wel-pwrow .wel-inp{flex:1;padding-right:72px;min-width:0}
.wel-show{position:absolute;right:6px;top:6px;bottom:6px;padding:0 12px;border-radius:8px;border:0;background:#2C3832;color:#E9EEEA;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.wel-links{display:flex;justify-content:center;flex-wrap:wrap;column-gap:20px;margin-top:-4px}
@media (min-height:760px){.wel-compact .wel-acts{min-height:498px}}
.wel-compact .wel-top{gap:12px}
.wel-compact .wel-logo{width:72px;height:72px;border-radius:18px}
.wel-compact .wel-logo svg{width:44px;height:44px}
.wel-compact .wel-h{font-size:34px}

/* ---- Kaiju: Bestiary and the after-workout screens ---- */
.ll .kj-px{image-rendering:pixelated;image-rendering:crisp-edges}
.ll .kj-type{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:10px;font-size:11px;font-weight:800;letter-spacing:.02em;color:#fff;text-transform:uppercase;white-space:nowrap}
.ll .kj-type.sm{height:16px;padding:0 5px;border-radius:8px;font-size:9px}
.ll .kj-types{display:flex;gap:6px;flex-wrap:wrap}
.ll .kj-types.center{justify-content:center;gap:3px}
.ll .kj-ph{display:inline-flex;align-items:center;justify-content:center;border-radius:28%;color:rgba(255,255,255,.92);font-weight:800;font-family:var(--disp-font,"Avenir Next Condensed","Arial Narrow","Roboto Condensed",sans-serif);box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}
.ll .kj-ph.fill{aspect-ratio:1;font-size:clamp(28px,11vw,64px)}
.ll .kj-stage{position:relative;overflow:hidden;width:100%}
.ll .kj-scene{position:absolute;left:0;right:0;bottom:0}
.ll .kj-bg{position:absolute;inset:0;width:100%;height:100%}
.ll .kj-sprite{position:absolute;height:auto}
.ll .kj-sprite-ph{display:block}
.ll .kj-shadow{position:absolute;fill:rgb(92,60,18);opacity:.32;overflow:visible}
.ll .kj-eyebrow{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.ll .kj-ink{color:var(--ink)}
.ll .kj-bar{height:10px;border-radius:5px;background:var(--track);position:relative;overflow:hidden}
.ll .kj-bar>i{position:absolute;top:0;bottom:0}
.ll .kj-bar-old{left:0;background:var(--solid);border-radius:5px 0 0 5px}
.ll .kj-bar-new{background:#F4C20D;border-radius:0 5px 5px 0;transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.ll .kj-up{color:#2F7A2F}
/* after a workout */
.ll .kj-recap{position:fixed;inset:0;z-index:60;overflow-y:auto;background:var(--paper);color:var(--ink);padding:calc(env(safe-area-inset-top) + 18px) 18px calc(env(safe-area-inset-bottom) + 24px)}
.ll .kj-recap.dark{background:#18231E;color:#E9EEEA}
.ll .kj-recap-in{max-width:420px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.ll .kj-tcard{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px 12px 10px;display:flex;gap:12px;align-items:center}
.ll .kj-tthumb{width:72px;height:72px;flex:none;display:flex;align-items:center;justify-content:center}
.ll .kj-tbody{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.ll .kj-trow{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.ll .kj-tname{font-family:var(--disp-font,"Avenir Next Condensed","Arial Narrow","Roboto Condensed",sans-serif);font-weight:800;font-size:21px;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .kj-tlv{font-size:13px;font-weight:800;white-space:nowrap}
.ll .kj-tsub{font-size:12px;color:var(--muted)} .ll .kj-tsub b{color:var(--ink)}
.ll .kj-evolved{font-size:13px;font-weight:800;color:#2F7A2F}
.ll .kj-open{border:2px dashed var(--line);border-radius:16px;min-height:64px;display:flex;align-items:center;gap:14px;padding:10px 18px;color:var(--muted);font-size:13px;line-height:1.4}
.ll .kj-open b{color:var(--ink)}
.ll .kj-open-plus{width:40px;height:40px;border-radius:50%;background:var(--track);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;flex:none}
.ll .kj-break{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;font-size:13px;line-height:1.7}
.ll .kj-break>div{display:flex;justify-content:space-between;gap:10px}
.ll .kj-break-sum{border-top:1px solid var(--line);margin-top:4px;padding-top:4px}
.ll .kj-break-note{color:var(--muted)} .ll .kj-break-note b{color:var(--ink)}
.ll .kj-meet-stage{border-radius:0;margin:0 -18px;width:calc(100% + 36px)}
.ll .kj-rarity{position:absolute;left:14px;top:12px;height:20px;padding:0 8px;border-radius:10px;font-size:11px;font-weight:800;display:inline-flex;align-items:center;color:#18231E;background:#D9E1DB}
.ll .kj-rarity.r-uncommon{background:#B79CE0}
.ll .kj-rarity.r-rare{background:#F4C20D}
.ll .kj-stage-types{position:absolute;right:14px;top:12px;display:flex;gap:6px}
.ll .kj-textbox{background:#FBFCFA;color:#18231E;border-radius:12px;border:3px solid #0F1512;box-shadow:inset 0 0 0 3px #D3DAD4;padding:14px 16px;font-family:ui-monospace,Menlo,monospace;font-size:13px;line-height:1.6;font-weight:600}
.ll .kj-nick input{width:100%;box-sizing:border-box;height:46px;border-radius:12px;background:#0F1512;border:1px solid #2C3832;color:#E9EEEA;padding:0 14px;font:inherit;font-size:16px}
.ll .kj-nick input::placeholder{color:#6E7C74}
.ll .btn.kj-yellow{background:#F4C20D;border-color:#F4C20D;color:#18231E}
.ll .kj-link{background:none;border:0;color:#9AA8A0;font:inherit;font-size:14px;font-weight:700;padding:8px;cursor:pointer}
.ll .kj-swap{display:flex;flex-direction:column;gap:8px}
.ll .kj-swap-h{font-weight:800;font-size:15px}
.ll .kj-swap-b{display:flex;align-items:center;gap:12px;background:#222D27;border:1px solid #2C3832;color:inherit;border-radius:12px;padding:6px 12px;font:inherit;font-weight:700;text-align:left;cursor:pointer}
.ll .kj-swap.light .kj-swap-b{background:var(--card);border-color:var(--line)}
.ll .kj-swap-t{width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex:none}
/* Bestiary */
.ll .kj-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.ll .kj-h1{margin:0;font-size:32px;line-height:1.05}
.ll .kj-progress{height:6px;border-radius:3px;background:var(--track);overflow:hidden}
.ll .kj-progress>i{display:block;height:100%;background:var(--solid);border-radius:3px}
.ll .kj-filters{display:flex;gap:8px;overflow-x:auto;margin:0 -14px;padding:0 14px 2px;scrollbar-width:none}
.ll .kj-filters::-webkit-scrollbar{display:none}
.ll .kj-filter{flex:none;height:32px;padding:0 13px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.ll .kj-filter.on{background:var(--solid);border-color:var(--solid);color:var(--on-solid)}
.ll .kj-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}
.ll .kj-tile{position:relative;overflow:hidden;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 8px 14px;display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--ink);text-decoration:none;min-width:0}
.ll .kj-tile.unknown{background:var(--track);border-style:dashed;padding-bottom:10px}
.ll .kj-num{align-self:flex-start;font-size:10px;font-weight:800;color:var(--muted)}
.ll .kj-teamtag{position:absolute;top:8px;right:8px;font-size:10px;font-weight:800;color:#18231E;background:#F4C20D;border-radius:8px;padding:1px 6px}
.ll .kj-teamtag.big{top:12px;left:12px;right:auto;font-size:11px;padding:2px 8px;border-radius:9px}
.ll .kj-copies{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.ll .kj-copy{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);color:inherit;border-radius:12px;padding:6px 12px;font:inherit;text-align:left;cursor:pointer}
.ll .kj-copy.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.ll .kj-copy-art{width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex:none}
.ll .kj-copy-name{font-weight:700;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .kj-copy-lv{font-size:12px;color:var(--muted);font-weight:700;flex:none}
.ll .kj-tile-art{height:72px;margin-top:8px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px}
.ll .kj-q{font-family:var(--disp-font,"Avenir Next Condensed","Arial Narrow","Roboto Condensed",sans-serif);font-size:40px;font-weight:800;color:var(--muted);opacity:.45}
.ll .kj-tile-name{font-family:var(--disp-font,"Avenir Next Condensed","Arial Narrow","Roboto Condensed",sans-serif);font-weight:800;font-size:15px;line-height:1.2;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .kj-tile.unknown .kj-tile-name{color:var(--muted)}
.ll .kj-tile-name.long{font-size:13px;line-height:18px;letter-spacing:-.2px}
.ll .kj-tile-lv{font-size:11px;font-weight:800}
.ll button.kj-tile{font:inherit;cursor:pointer;text-align:center}
.ll .kj-tile.off{opacity:.45;cursor:default}
.ll .kj-lead{margin:-4px 0 0}
.ll .kj-teamcard{position:relative;padding:0}
.ll .kj-teamlist{display:flex;flex-direction:column;gap:12px}
.ll.desk .kj-teamlist{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.ll.desk .kj-teamlist>*{min-height:120px}
.ll .kj-teamopen{flex:1;min-width:0;display:flex;gap:12px;align-items:center;background:none;border:0;padding:12px 44px 12px 10px;font:inherit;color:inherit;text-align:left;cursor:pointer;border-radius:16px}
.ll .kj-teamx{position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--muted);display:flex;align-items:center;justify-content:center;cursor:pointer}
.ll .kj-openbtn{width:100%;background:none;font:inherit;text-align:left;cursor:pointer}
.ll .me-stat-link{text-decoration:none;display:block;cursor:pointer}
.ll .kj-starter{display:flex;flex-direction:column;gap:10px}
.ll .kj-starter .kj-lead{margin:-6px 0 0}
.ll .kj-spot{position:relative;flex:1;min-height:180px;border-radius:20px;overflow:hidden;background:#101512}
.ll .kj-spot-scene{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.ll .kj-spot-k{position:absolute;bottom:18%;left:50%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;background:none;border:0;padding:0;cursor:pointer;transform-origin:50% 100%;transition:left .45s cubic-bezier(.4,0,.2,1),bottom .45s cubic-bezier(.4,0,.2,1),transform .45s cubic-bezier(.4,0,.2,1),filter .45s,opacity .45s}
.ll .kj-spot-k img{position:relative;z-index:1}
.kj-spr{position:relative;z-index:1;display:block;pointer-events:auto}
.kj-spot-k .kj-spr img{position:absolute;max-width:none}
.ll .kj-spot-sh{position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);fill:#000;opacity:.5}
.ll .kj-spot-k.p0{transform:translateX(-50%) scale(1);z-index:3;cursor:default}
.ll .kj-spot-k.p1{left:79%;bottom:38%;transform:translateX(-50%) scale(.5);z-index:1;filter:brightness(.4) saturate(.7)}
.ll .kj-spot-k.p2{left:21%;bottom:38%;transform:translateX(-50%) scale(.5);z-index:1;filter:brightness(.4) saturate(.7)}
.ll .kj-spot-arrow{position:absolute;bottom:13%;width:40px;height:40px;padding:0;border:0;background:none;display:block;cursor:pointer;z-index:4}.ll .kj-spot-arrow svg{display:block}.ll .kj-pa-fill{fill:#1c231f}.ll .kj-pa-edge{fill:#5a655d}.ll .kj-pa-ink{fill:#E3E8E3}.ll .kj-spot-arrow:active .kj-pa-fill{fill:#303933}
.ll .kj-spot-arrow.l{left:10px}.ll .kj-spot-arrow.r{right:10px}
.ll .kj-spot-name{position:absolute;left:0;right:0;bottom:calc(18% - 44px);text-align:center;color:#E3E8E3;font-size:26px;line-height:1;z-index:4;text-shadow:2px 2px 0 #0b0f0d;pointer-events:none}
.ll .kj-spot-dots{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:6px;z-index:4}
.ll .kj-spot-dots i{width:8px;height:8px;border-radius:0;background:#303933}.ll .kj-spot-dots i.on{background:#E3E8E3}
.ll .kj-starter-info{display:flex;flex-direction:column;gap:6px}
.ll .kj-starter-row{display:flex;align-items:center;justify-content:center;gap:10px}
.ll .kj-starter-row .kj-type{height:28px;padding:0 12px;border-radius:14px;font-size:14px}
.ll .kj-starter-name{font-size:26px;line-height:1.05}
.ll .kj-starter-intro{margin:0;font-size:13px;line-height:1.45;height:57px;overflow:hidden}
.ll .kj-starter-evo{display:flex;align-items:center;justify-content:center;gap:8px}
.ll .kj-starter-evo-b{display:flex;align-items:center;gap:6px;padding:4px 10px 4px 6px;border-radius:12px;background:var(--track);border:1px dashed var(--line)}
.ll .kj-starter-evo-b.cur{background:var(--card);border:1px solid var(--solid)}
.ll .kj-starter-evo-b small{font-size:11px;font-weight:800;color:var(--muted);white-space:nowrap}.ll .kj-starter-evo-b.cur small{color:var(--ink)}
.ll .kj-starter-evo .kj-evo-arrow{margin:0}
.ll .kj-starter-ask{box-sizing:border-box;height:57px;padding:4px 12px;font-size:12.5px;line-height:1.4;display:flex;align-items:center}
.ll .kj-spot.asking .kj-spot-arrow{visibility:hidden}
.ll .kj-starter-yn{display:flex;gap:10px}.ll .kj-starter-yn .btn{flex:1;margin:0}
body.kj-noscroll{overscroll-behavior:none;touch-action:pan-x pinch-zoom}
.ll.desk .kj-starter{max-width:640px;margin:0 auto}
.ll.desk .kj-grid{grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}.ll.desk .kj-tile{padding:10px 8px 16px}.ll.desk .kj-tile-art{height:140px}.ll.desk .kj-tile-art img{zoom:2}.ll.desk .kj-tile-name,.ll.desk .kj-tile-name.long{font-size:18px;line-height:1.2;letter-spacing:0}.ll.desk .kj-tile-lv{font-size:12px}
.ll .kj-lock{font-size:11px;color:var(--muted);text-align:center;line-height:1.3}
.ll .kj-stripe{position:absolute;left:0;right:0;bottom:0;height:5px;display:flex}
.ll .kj-stripe>i{flex:1}
.ll .kj-back{align-self:flex-start;display:inline-flex;align-items:center;gap:2px;background:none;border:0;padding:0;font:inherit;font-size:15px;font-weight:700;color:var(--hold);cursor:pointer}
.ll .kj-banner{border-radius:18px}
.ll .kj-banner-sil .kj-sprite{filter:brightness(0);opacity:.55}
.ll .kj-types-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ll .kj-rare{display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:14px}
.ll .kj-rsym{fill:currentColor;flex:none}
.ll .kj-rsym.common{fill:#8A949A}.ll .kj-rsym.uncommon{fill:#3F8FD8}.ll .kj-rsym.rare{fill:#E0A400}
.ll .kj-detail.desk .kj-rare{font-size:17px}
.ll .kj-evo-lv{align-self:flex-start;margin-top:26px;font-size:11px;font-weight:800;color:var(--muted);white-space:nowrap}
.ll .kj-detail.desk .kj-evo-lv{margin-top:60px;font-size:14px}
.ll .kj-only{display:inline-flex;align-items:center;gap:4px}
.ll .kj-dex-text{margin:0;font-size:14px;line-height:1.5}
.ll .kj-facts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ll .kj-facts>div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;min-width:0}
.ll .kj-facts span{font-size:11px;color:var(--muted)}
.ll .kj-facts b{font-size:14px;margin-top:1px;line-height:1.3}
.ll .kj-detail.desk .kj-dex-text{font-size:17px}
.ll .kj-detail.desk .kj-facts{gap:12px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
.ll .kj-detail.desk .kj-detail-art>div+div{margin-top:16px}
.ll .kj-detail.desk .kj-detail-art .kj-copies{flex-direction:row;flex-wrap:wrap}
.ll .kj-detail.desk .kj-detail-art .kj-copy{flex:1 1 220px}
.ll .kj-detail.desk .kj-facts>div{padding:12px 14px;border-radius:14px}
.ll .kj-detail.desk .kj-facts span{font-size:13px}
.ll .kj-detail.desk .kj-facts b{font-size:17px}
.ll .kj-namerow{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ll .kj-name{margin:0;font-size:28px;line-height:1.05}
.ll .kj-rename{display:flex;flex-direction:column;gap:8px}
.ll .kj-lvrow{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;margin-bottom:6px}
.ll .kj-evo{display:flex;align-items:flex-start;gap:6px}
.ll .kj-evo-step{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px}
.ll .kj-evo-box{width:72px;height:72px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--track);border:1px dashed var(--line)}
.ll .kj-evo-step.cur .kj-evo-box{background:var(--card);border:2px solid var(--solid)}
.ll .kj-evo-box .kj-q{font-size:30px}
.ll .kj-evo-l{font-size:11px;font-weight:700;color:var(--muted)}
.ll .kj-evo-step.cur .kj-evo-l{color:var(--ink)}
.ll .kj-evo-arrow{color:var(--muted);font-size:16px;margin-top:26px}
.ll .kj-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ll .kj-stats>div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;min-width:0}
.ll .kj-stats span{font-size:11px;color:var(--muted)}
.ll .kj-stats b{font-size:15px;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .kj-sil{filter:brightness(0);opacity:.26}
.ll.dark .kj-sil{filter:brightness(0) invert(1);opacity:.16}
.ll .kj-ph.kj-sil{box-shadow:none}
.ll .kj-detail-grid{display:flex;flex-direction:column;gap:12px}
.ll .kj-detail-info{display:flex;flex-direction:column;gap:14px}
.ll .kj-detail.desk{max-width:1280px}
.ll .kj-detail.desk .kj-detail-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(500px,6fr);gap:40px;align-items:start}
.ll .kj-detail .kj-types .kj-type{height:30px;padding:0 15px;border-radius:15px;font-size:15px;letter-spacing:.04em}
.ll .kj-detail.desk .kj-types .kj-type{height:36px;padding:0 18px;border-radius:18px;font-size:18px}
.ll .kj-detail.desk .kj-name{font-size:40px}
.ll .kj-detail.desk .kj-detail-info{gap:14px}
.ll.desk .page:has(>.kj-detail.desk){padding-bottom:24px}
.ll .kj-detail.desk .kj-namerow .small{font-size:15px}
.ll .kj-detail.desk .kj-lvrow{font-size:16px}
.ll .kj-detail.desk .kj-lvrow .small{font-size:15px}
.ll .kj-detail.desk .kj-bar{height:14px;border-radius:7px}
.ll .kj-detail.desk .kj-eyebrow{font-size:14px}
.ll .kj-detail.desk .kj-evo-box{width:136px;height:136px;border-radius:20px}
.ll .kj-detail.desk .kj-evo-l{font-size:14px}
.ll .kj-detail.desk .kj-evo-arrow{font-size:22px;margin-top:56px}
.ll .kj-detail.desk .kj-stats{gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.ll .kj-detail.desk .kj-stats>div{padding:12px 14px;border-radius:14px}
.ll .kj-detail.desk .kj-stats span{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .kj-detail.desk .kj-stats b{font-size:22px;margin-top:2px}
.ll .kj-detail.desk .kj-detail-art{position:sticky;top:84px}
.ll .kj-stats-line{display:flex;gap:14px;margin-top:6px;color:var(--muted)} .ll .kj-stats-line b{color:var(--ink)}
.ll .kj-ph.fill{font-size:clamp(20px,7vw,40px)}

/* Gymdex page: GBA summary screen */
.ll:has(.kj-gba){background-color:#5FA8D8;background-image:repeating-linear-gradient(135deg,#6FB8E6 0 12px,#5FA8D8 12px 24px)}
.ll:has(.kj-gba) .page{background:transparent}
html:has(.kj-gba),body:has(.kj-gba){overscroll-behavior-y:none;scrollbar-width:none}
html:has(.kj-gba){background:#E8584A}
html:has(.kj-gba)::-webkit-scrollbar,body:has(.kj-gba)::-webkit-scrollbar{display:none;width:0;height:0}
.ll .kj-gba{--gba-ink:#2A3348;--gba-red:#E8584A;font-family:"Jersey 10",monospace;color:var(--gba-ink);display:flex;flex-direction:column;gap:18px}
.ll .kj-gba .gba-bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;background:var(--gba-red);box-shadow:inset 0 -4px 0 #A8322A;padding:10px 16px 12px;margin:0 -14px}
.ll .page>.kj-gba:first-child .gba-bar{margin-top:calc(-18px - env(safe-area-inset-top,0px));padding-top:calc(12px + env(safe-area-inset-top,0px))}
.ll .gba-back{justify-self:start;background:none;border:0;padding:8px 0;font:14px Silkscreen,monospace;color:#FFF;text-shadow:2px 2px 0 #A8322A;cursor:pointer}
.ll .gba-title{margin:0;font:700 22px Silkscreen,monospace;letter-spacing:1px;color:#FFF;text-shadow:3px 3px 0 #A8322A}
.ll .gba-barnum{justify-self:end;font:14px Silkscreen,monospace;color:#FFE08A;text-shadow:2px 2px 0 #A8322A}
.ll .gba-win{background:#F8F4E8;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 4px #8FB4E8;margin:0 4px}
.ll .gba-grid,.ll .gba-info{display:flex;flex-direction:column;gap:18px}
.ll .gba-stagewin{padding:4px}
.ll .gba-stagewin .kj-stage{background:#F8F4E8}
.ll .gba-stagewin .kj-shadow{fill:#C9BC98;opacity:1}
.ll .gba-plate{padding:12px 16px;display:flex;flex-direction:column;gap:10px}
.ll .gba-namerow{display:flex;align-items:center;justify-content:space-between;gap:10px}
.ll .gba-name{margin:0;font:20px/1.1 Silkscreen,monospace;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .gba-num{font:13px Silkscreen,monospace;color:#5E6880;flex:none}
.ll .kj-gba .kj-type{height:24px;padding:0 10px;border-radius:0;font:13px Silkscreen,monospace;letter-spacing:.02em;box-shadow:0 -2px 0 rgba(0,0,0,.35),0 2px 0 rgba(0,0,0,.35),-2px 0 0 rgba(0,0,0,.35),2px 0 0 rgba(0,0,0,.35);margin:2px}
.ll .gba-rarity{display:inline-flex;align-items:center;gap:6px;font:12px Silkscreen,monospace;flex:none}
.ll .gba-evowin{padding:14px 16px}
.ll .gba-label{font:11px Silkscreen,monospace;color:#5E6880;margin-bottom:10px}
.ll .gba-evo{display:flex;align-items:flex-start;justify-content:space-between;gap:4px}
.ll .gba-evo-step{display:flex;flex-direction:column;align-items:center;gap:6px;color:inherit;text-decoration:none;min-width:0}
.ll .gba-evo-box{width:76px;height:76px;display:flex;align-items:center;justify-content:center;background:#E4E8EE}
.ll .gba-evo-step.cur .gba-evo-box{background:#FFF;box-shadow:0 0 0 3px var(--gba-red)}
.ll .gba-evo-name{font:9px Silkscreen,monospace;white-space:nowrap}
.ll .gba-evo-lv{font:10px Silkscreen,monospace;color:#5E6880;margin-top:32px;flex:none}
.ll .gba-text{background:#FFF;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 4px var(--gba-red);padding:14px 16px}
.ll .gba-text p{margin:0;font-size:22px;line-height:1.2}
.ll .gba-btn{display:flex;align-items:center;justify-content:space-between;width:calc(100% - 8px);margin:0 4px;border:0;background:#FFE08A;color:var(--gba-ink);padding:14px 18px;font:17px Silkscreen,monospace;cursor:pointer;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 -4px 0 #D8A838}
.ll .gba-btn:active:not(:disabled){box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 4px 0 #D8A838}
.ll .gba-btn:disabled{background:#D6DAE0;color:#7A8294;box-shadow:0 -4px 0 0 #7A8294,0 4px 0 0 #7A8294,-4px 0 0 0 #7A8294,4px 0 0 0 #7A8294,inset 0 -4px 0 #BCC2CA;cursor:default}
.ll .gba-back:focus-visible,.ll .gba-btn:focus-visible,.ll .gba-evo-step:focus-visible{outline:3px solid #FFE08A;outline-offset:4px}
.ll.desk .page:has(>.kj-gba){padding-bottom:24px}
.ll:not(.desk) .page:has(>.kj-gba){padding-bottom:calc(100px + env(safe-area-inset-bottom,0px))}
.ll .kj-gba.desk{max-width:1180px;margin:0 auto;width:100%}
.ll .kj-gba.desk .gba-bar{margin:0}
.ll .kj-gba.desk .gba-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(520px,6fr);gap:28px;align-items:start}
.ll .kj-gba.desk .gba-evo-box{width:140px;height:140px}
.ll .kj-gba.desk .gba-evo-name{font-size:12px}
.ll .kj-gba.desk .gba-evo-lv{font-size:13px;margin-top:62px}
.ll .kj-gba.desk .gba-name{font-size:26px}
.ll .kj-gba.desk .gba-num{font-size:15px}
.ll .kj-gba.desk .gba-text p{font-size:24px}

/* The rest of the Kaiju tab in the same GBA style */
.ll .kj-gba .gba-tabs{display:flex;gap:10px;margin:0 4px}
.ll .gba-tab{flex:1;height:40px;border:0;background:#C8D8F0;color:var(--gba-ink);font:13px Silkscreen,monospace;cursor:pointer;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink)}
.ll .gba-tab.on{background:#FFE08A;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink),inset 0 -3px 0 #D8A838}
.ll .gba-lead p{font-size:20px}
.ll .me-gba .gba-set{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;margin-left:auto;background:#FFF;color:var(--gba-ink);border:0;border-radius:0;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink);cursor:pointer}
.ll .me-gba .gba-barnum{justify-self:end}
.ll .me-card{padding:16px}
.ll .me-card-top{display:flex;gap:14px;align-items:center}
.ll .me-card-av{flex:none;width:68px;height:68px;background:#FFF;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink);display:flex;align-items:center;justify-content:center}
.ll .me-card-av img{width:60px;height:60px;border-radius:12px}
.ll .me-card-name{margin:0 0 6px;font:700 22px Silkscreen,monospace;letter-spacing:1px;color:var(--gba-ink)}
.ll .me-card-chips{display:flex;flex-wrap:wrap;gap:8px}
.ll .me-card-chip{font:11px Silkscreen,monospace;background:#E4E8EE;color:var(--gba-ink);padding:3px 7px;box-shadow:0 -2px 0 #8FA0B8,0 2px 0 #8FA0B8,-2px 0 0 #8FA0B8,2px 0 0 #8FA0B8;margin:2px}
.ll .me-card-team{display:flex;align-items:center;gap:12px;margin-top:14px;padding-top:12px;border-top:3px solid #C8D2DE}
.ll .me-card-lbl{font:12px Silkscreen,monospace;color:#5E6880}
.ll .me-card-mate{display:flex;width:52px;height:52px;align-items:center;justify-content:center;background:#FFF;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink);margin:3px}
.ll .me-gstats{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:0 4px}
.ll .me-gstats .gba-win{margin:0}
.ll .me-gstat{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;color:var(--gba-ink);text-decoration:none}
.ll .me-gstat b{font:34px/1 "Jersey 10",monospace;display:flex;align-items:baseline;gap:2px}
.ll .me-gstat b small{font-size:20px;color:#5E6880}
.ll .me-gstat span{font:11px Silkscreen,monospace;color:#5E6880}
.ll .me-gstat.tap:active{background:#FFE08A}
.ll .me-card-namerow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}
.ll .me-card-namerow .me-card-name{margin:0}
.ll .me-card-coins{display:inline-flex;align-items:center;gap:5px;font:24px/1 "Jersey 10",monospace;color:var(--gba-ink)}
.ll .me-card-open{display:flex;width:52px;height:52px;align-items:center;justify-content:center;background:#E4E8EE;color:#8FA0B8;font:700 20px Silkscreen,monospace;text-decoration:none;box-shadow:0 -2px 0 #8FA0B8,0 2px 0 #8FA0B8,-2px 0 0 #8FA0B8,2px 0 0 #8FA0B8;margin:3px}
.ll .me-card-open:active{background:#FFE08A}
.ll .me-toprow{display:flex;flex-direction:column;gap:18px}
.ll .me-gba .inp{font:20px "Jersey 10",monospace;color:var(--gba-ink);min-height:44px}
.ll .me-gba table{font:18px "Jersey 10",monospace}
.ll .me-gba th{font:12px Silkscreen,monospace;color:#5E6880}
.ll .me-gba td{font:18px "Jersey 10",monospace}
.ll.desk .me-gba{max-width:1000px;margin:0 auto;width:100%;gap:26px}
.ll.desk .me-gba .me-toprow{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:26px;align-items:stretch}
.ll.desk .me-gba .me-card{padding:20px;display:flex;flex-direction:column;justify-content:space-between}
.ll.desk .me-gba .me-card-av{width:80px;height:80px}
.ll.desk .me-gba .me-card-av img{width:70px;height:70px}
.ll.desk .me-gba .me-card-name{font-size:26px}
.ll.desk .me-gba .me-card-mate,.ll.desk .me-gba .me-card-open{width:56px;height:56px}
.ll.desk .me-gba .me-gstats{gap:22px;margin:0}
.ll.desk .me-gba .me-gstat{justify-content:center;padding:16px 8px}
.ll.desk .me-gba .me-gstat b{font-size:40px}
.ll.desk .me-gba .me-gstat b small{font-size:22px}
.ll.desk .me-gba .me-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px;margin:0 4px}
.ll.desk .me-gba .me-pair>.card{margin:0}
.ll .me-gba .card{background:#F8F4E8;border:0;border-radius:0;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 4px #8FB4E8;margin:0 4px;padding:18px 16px;color:var(--gba-ink)}
.ll .me-gba .card h2,.ll .me-gba .card .disp.tbl-h{font:700 17px Silkscreen,monospace;letter-spacing:.5px;text-transform:uppercase;color:var(--gba-ink)}
.ll .me-gba .stat{background:#FFF;border:0;border-radius:0;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink);margin:3px}
.ll .me-gba .stat{padding:6px 4px 5px;gap:0;justify-content:center}
.ll .me-gba .stat-n{font:30px/1 "Jersey 10",monospace;color:var(--gba-ink)}
.ll .me-gba .stat-unit{font:15px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .stat>.small{font:15px/1.1 "Jersey 10",monospace;color:#5E6880;margin:0}
.ll .me-gba .stats{gap:12px}
.ll .me-gba .seg{border:0;border-radius:0;gap:6px;overflow:visible;margin:12px 3px}
.ll .me-gba .segb{border:0;border-radius:0;background:#E4E8EE;color:#5E6880;font:12px Silkscreen,monospace;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink);padding:8px 4px}
.ll .me-gba .segb.on{background:#FFE08A;color:var(--gba-ink)}
.ll .me-gba .btn{border:0;border-radius:0;background:#FFE08A;color:var(--gba-ink);font:14px Silkscreen,monospace;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink),inset 0 -3px 0 #D8A838;margin:3px}
.ll .me-gba .btn.full{width:calc(100% - 6px)}
.ll .me-gba .btn.ghost{background:#FFF;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink)}
.ll .me-gba .iconbtn{border:0;border-radius:0;background:#FFF;color:var(--gba-ink);box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink);width:36px;height:36px;margin:3px}
.ll .me-gba .inp{border:0;border-radius:0;background:#FFF;box-shadow:inset 0 0 0 2px #8FA0B8}
.ll .me-gba .bar-track,.ll .me-gba .bar-fill{border-radius:0}
.ll .me-gba .mm-legend{font:14px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .mm-legend i{border-radius:0}
.ll .me-gba .bar-track{background:#E4E8EE;box-shadow:inset 0 0 0 2px #C8D2DE}
.ll .me-gba .bar-l,.ll .me-gba .bar-v{font-family:"Jersey 10",monospace;font-size:16px}
.ll .me-gba .small,.ll .me-gba .muted{font-family:"Jersey 10",monospace;font-size:16px}
.ll .me-gba p{font-family:"Jersey 10",monospace;font-size:17px}
.ll .me-gba .plusbtn{border:0;border-radius:0;background:#FFE08A;color:var(--gba-ink);box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink);width:34px;height:34px;margin:3px}
.ll .me-gba .wbadge{border-radius:0;font:11px Silkscreen,monospace;background:#E4E8EE;box-shadow:0 -2px 0 #8FA0B8,0 2px 0 #8FA0B8,-2px 0 0 #8FA0B8,2px 0 0 #8FA0B8}
.ll .me-gba .tag{border-radius:0}
.ll .me-gba .strong,.ll .me-gba b,.ll .me-gba strong{font-weight:400}
.ll .me-gba p.strong,.ll .me-gba .small.strong{font-size:19px;color:var(--gba-ink)}
.ll .me-gba .field{font-family:"Jersey 10",monospace;font-size:18px}
.ll .kj-recap.kj-recap-gba{background-color:#5FA8D8;background-image:repeating-linear-gradient(135deg,#6FB8E6 0 12px,#5FA8D8 12px 24px);padding:env(safe-area-inset-top) 0 calc(env(safe-area-inset-bottom) + 24px)}
.ll .kj-rc{max-width:460px;margin:0 auto;padding:0 14px 8px}
.ll .kj-rc .gba-bar{margin:0 -14px}
.ll .kj-rc-lead{padding:12px 16px}
.ll .kj-rc-lead p{font-size:20px}
.ll .kj-rc .kj-rc-card .kj-teamopen{display:flex;gap:12px;align-items:center;padding:12px;width:100%;box-sizing:border-box}
.ll .kj-rc .kj-tbody{flex:1;min-width:0}
.ll .kj-rc-exp{margin:6px 0 4px}
.ll .kj-rc-up{color:#2E8B3E}
.ll .kj-rc-evolved{font:11px Silkscreen,monospace;color:#C8302C;margin-top:4px}
.ll .kj-rc-rows{padding:10px 16px;font:18px/1.35 "Jersey 10",monospace}
.ll .kj-rc-rows.flat{padding:4px 0 0;box-shadow:none;background:none}
.ll .kj-rc-rows>div{display:flex;justify-content:space-between;gap:10px}
.ll .kj-rc-rows b{font:14px Silkscreen,monospace}
.ll .kj-rc-sum{border-top:3px solid #C8D2DE;margin-top:4px;padding-top:4px}
.ll .kj-rc-note{color:#5E6880}
.ll .kj-rc-coins{padding:12px 16px}
.ll .kj-rc-coinhead{display:flex;align-items:center;gap:10px}
.ll .kj-rc-coinn{font:700 26px Silkscreen,monospace}
.ll .kj-rc-coinl{font:13px Silkscreen,monospace;color:#8a6a2a}
.ll .kj-rc-list{padding:10px 16px;display:flex;flex-direction:column;gap:8px}
.ll .kj-rc-h{font:13px Silkscreen,monospace;color:#5E6880}
.ll .kj-rc-item{display:flex;align-items:center;gap:10px;font-size:18px;line-height:1.15}
.ll .kj-rc-item.col{flex-direction:column;align-items:flex-start;gap:0}
.ll .kj-rc-item>b{margin-left:auto;font:13px Silkscreen,monospace}
.ll .kj-rc-t{flex:1;min-width:0}
.ll .kj-rc-item.col .kj-rc-t{font:12px Silkscreen,monospace}
.ll .kj-rc-s{color:#5E6880}
.ll .kj-rc-star{flex:none}
.ll .kj-rc-tier{flex:none;font:10px Silkscreen,monospace;color:var(--gba-ink);padding:3px 6px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .kj-rc-k-up,.ll .kj-rc-k-upweight{color:#2E8B3E}
.ll .kj-rc-k-down,.ll .kj-rc-k-stall{color:#C8302C}
.ll .kj-wallet{display:flex;align-items:center;gap:8px;padding:8px 14px;font:13px Silkscreen,monospace;color:var(--gba-ink)}
.ll .kj-wallet .coin-ico{flex:none}
.ll .kj-wallet-n{font-size:18px}
.ll .kj-wallet-l{font-size:11px;color:#8a6a2a}
.ll .kj-coins{display:inline-flex;align-items:center;gap:4px}
.ll .coinline{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0}
.ll .coin-ico{image-rendering:pixelated}
.ll .gba-text p{margin:0}
.ll .gba-exp{display:flex;align-items:center;gap:6px}
.ll .gba-exp>span{font:10px Silkscreen,monospace;color:#E89838}
.ll .gba-exp>i{flex:1;height:10px;background:var(--gba-ink);padding:2px;box-sizing:border-box;display:flex}
.ll .gba-exp>i>b{display:block;background:#58B8F8;box-shadow:inset 0 -2px 0 #2888D0}
.ll .gba-found{display:flex;align-items:center;gap:10px;padding:12px 16px;font:12px Silkscreen,monospace}
.ll .gba-found>i{flex:1;height:12px;background:var(--gba-ink);padding:2px;box-sizing:border-box;display:flex}
.ll .gba-found>i>b{display:block;background:#78D858;box-shadow:inset 0 -2px 0 #48A838}
.ll .kj-gba .kj-teamlist{gap:18px}
.ll .kj-gba .kj-teamcard{position:relative;padding:0}
.ll .kj-gba .kj-teamopen{border-radius:0;padding:12px 48px 12px 12px}
.ll .kj-gba .kj-tthumb{background:#FFF;width:76px;height:76px}
.ll .kj-gba .kj-tname{font:16px Silkscreen,monospace}
.ll .kj-gba .kj-tlv{font:13px Silkscreen,monospace}
.ll .kj-gba .kj-tsub{font:10px Silkscreen,monospace;color:#5E6880}
.ll .kj-gba .kj-teamx{top:10px;right:10px;width:30px;height:30px;border:0;border-radius:0;background:#E8584A;color:#FFF;font:14px Silkscreen,monospace;box-shadow:0 -2px 0 0 var(--gba-ink),0 2px 0 0 var(--gba-ink),-2px 0 0 0 var(--gba-ink),2px 0 0 0 var(--gba-ink)}
.ll .kj-gba .kj-teamx.armed{background:#A8221E;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink),0 0 0 4px #FFE08A}
.ll .kj-gba .kj-tsub.warn{color:#C8302C}
.ll .kj-gba .kj-openbtn{width:auto;display:flex;align-items:center;gap:14px;min-height:76px;padding:12px 16px;border:0;background:#E4E8EE;color:#5E6880;font:19px/1.15 "Jersey 10",monospace;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 4px #C8D2DE}
.ll .kj-gba .kj-openbtn b{color:var(--gba-ink);font:13px Silkscreen,monospace}
.ll .kj-gba .kj-open-plus{width:44px;height:44px;border-radius:0;background:#FFF;color:var(--gba-ink);font:30px "Jersey 10",monospace;display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 -2px 0 0 var(--gba-ink),0 2px 0 0 var(--gba-ink),-2px 0 0 0 var(--gba-ink),2px 0 0 0 var(--gba-ink)}
.ll .kj-gba .kj-filters{margin:0;padding:6px 4px;gap:12px}
.ll .kj-gba .kj-filter{height:34px;border:0;border-radius:0;background:#F8F4E8;color:var(--gba-ink);font:12px Silkscreen,monospace;padding:0 12px;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink)}
.ll .kj-gba .kj-filter.on{background:#FFE08A;box-shadow:0 -3px 0 0 var(--gba-ink),0 3px 0 0 var(--gba-ink),-3px 0 0 0 var(--gba-ink),3px 0 0 0 var(--gba-ink),inset 0 -3px 0 #D8A838}
.ll .kj-gba .kj-grid{gap:18px;padding:4px}
.ll .kj-gba .kj-tile{color:var(--gba-ink);border:0;border-radius:0;background:#F8F4E8;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 3px #8FB4E8;padding:10px 8px 16px}
.ll .kj-gba .kj-tile.unknown{background:#E4E8EE;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 3px #C8D2DE}
.ll .kj-gba .kj-num{font:10px Silkscreen,monospace;color:#5E6880}
.ll .kj-gba .kj-tile-name,.ll .kj-gba .kj-tile-name.long{font:11px/1.3 Silkscreen,monospace;letter-spacing:0;text-transform:uppercase}
.ll .kj-gba .kj-tile-name.long{font-size:10px}
.ll .kj-gba .kj-tile-lv{font:11px Silkscreen,monospace}
.ll .kj-gba .kj-teamtag,.ll .gba-teamtag{border-radius:0;background:#FFE08A;color:var(--gba-ink);font:10px Silkscreen,monospace;padding:2px 6px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .gba-teamtag{position:absolute;top:12px;left:12px;font-size:12px;z-index:2}
.ll .kj-gba .kj-stripe{height:10px;left:3px;right:3px;bottom:3px}
.ll .kj-gba .kj-tile{padding-bottom:20px}
.ll.desk .kj-gba .kj-stripe{height:14px}
.ll.desk .kj-gba .kj-tile{padding-bottom:24px}
.ll .kj-gba .kj-lock{font:10px Silkscreen,monospace;color:#5E6880}
.ll .kj-gba .kj-tile.off{opacity:.5}
.ll .kj-gba .kj-tile:focus-visible,.ll .gba-tab:focus-visible,.ll .kj-gba .kj-filter:focus-visible,.ll .kj-gba .kj-teamopen:focus-visible,.ll .kj-gba .kj-openbtn:focus-visible{outline:3px solid #FFE08A;outline-offset:4px}
.ll.desk .kj-gba .kj-grid{gap:20px}
.ll.desk .kj-gba .kj-tile-name,.ll.desk .kj-gba .kj-tile-name.long{font-size:14px}
.ll.desk .kj-gba .kj-teamlist{gap:20px}
.ll .gba-lvrow{display:flex;align-items:center;gap:10px}
.ll .gba-lvrow .gba-exp{flex:1}
.ll .gba-lv{font:17px Silkscreen,monospace}
.ll .gba-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px;padding:14px 16px}
.ll .gba-stats>div{display:flex;flex-direction:column;gap:3px;min-width:0}
.ll .gba-stats span{font:10px Silkscreen,monospace;color:#5E6880}
.ll .gba-stats b{font:15px Silkscreen,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ll .kj-gba.desk .gba-stats{grid-template-columns:repeat(4,minmax(0,1fr))}
.ll .gba-sbtn{border:0;background:#FFE08A;color:var(--gba-ink);font:12px Silkscreen,monospace;padding:7px 10px;cursor:pointer;flex:none;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink),inset 0 -2px 0 #D8A838}
.ll .gba-sbtn.alt{background:#FFF;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink),inset 0 -2px 0 #C8D2DE}
.ll .gba-row{display:flex;gap:12px}
.ll .gba-rename{display:flex;flex-direction:column;gap:8px}
.ll .gba-rename .gba-label{margin:0}
.ll .gba-input{height:40px;border:0;background:#FFF;color:var(--gba-ink);font:22px "Jersey 10",monospace;padding:0 10px;margin:2px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink);border-radius:0}
.ll .gba-input:focus{outline:3px solid #FFE08A;outline-offset:2px}
.ll .gba-copies{padding:12px 14px;display:flex;flex-direction:column;gap:6px;align-items:stretch}
.ll .gba-copies .gba-label{margin-bottom:4px}
.ll .gba-copies>.gba-sbtn{align-self:flex-start;margin-top:6px}
.ll .gba-copy{display:flex;align-items:center;gap:10px;border:0;background:none;padding:4px 6px;color:var(--gba-ink);font:13px Silkscreen,monospace;cursor:pointer;text-align:left}
.ll .gba-copy.on{background:#FFE08A}
.ll .gba-copy-art{width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex:none}
.ll .gba-copy-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .gba-q{font:32px "Jersey 10",monospace;color:#8A94A6}
.ll .gba-btn.alt{background:#FFF;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 -4px 0 #C8D2DE}
.ll .kj-gba .kj-tile.unknown .kj-tile-name,.ll .kj-gba .muted{color:#5E6880}
.ll.dark .kj-gba .kj-sil{filter:brightness(0);opacity:.26}
.ll .kj-gba .kj-tile.big{padding:10px 4px 20px}
.ll.desk .kj-gba .kj-tile.big{padding-bottom:24px}
.ll .kj-gba .kj-tile.big .kj-tile-art{height:100px;margin-top:4px}
.ll.desk .kj-gba .kj-tile.big .kj-tile-art{height:132px}
.ll.desk .kj-gba .kj-tile.big .kj-tile-art img{zoom:1}
.ll .gba-stagewin{position:relative}
.ll .kj-stage.pokable{cursor:pointer;-webkit-tap-highlight-color:transparent}
.ll .gba-arrow{position:absolute;bottom:12px;z-index:3;width:40px;height:44px;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center}
.ll .gba-arrow.l{left:6px}.ll .gba-arrow.r{right:6px}
.ll .gba-arrow .kj-pa-fill{fill:#FFF}.ll .gba-arrow .kj-pa-edge{fill:var(--gba-ink)}.ll .gba-arrow .kj-pa-ink{fill:var(--gba-ink)}
.ll .gba-arrow:active .kj-pa-fill{fill:#FFE08A}
.ll .gba-arrow:focus-visible{outline:3px solid #FFE08A}
/* Starter screen */
.ll .kj-gba.kj-starter{gap:16px}
.ll .kj-gba .kj-spot{border-radius:0;margin:0 4px;box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink)}
.ll .kj-gba .kj-spot-name{font:22px Silkscreen,monospace;letter-spacing:1px}
.ll .kj-starter-text{padding:10px 14px;display:flex;flex-direction:column;gap:8px;height:118px;box-sizing:border-box;flex:none}
.ll .kj-starter-text p{font-size:20px;line-height:1.2}
.ll .kj-gba .kj-starter-row{justify-content:flex-start}
.ll .kj-gba .kj-starter-row .kj-type{height:24px;padding:0 10px;font-size:14px;border-radius:0}
.ll .kj-gba .kj-starter-yn{gap:16px;margin:0 4px}
.ll .kj-gba .kj-starter-yn .gba-btn{margin:0;width:auto;flex:1;justify-content:center}
.ll .kj-gba.kj-starter>.gba-btn{justify-content:center;flex:none}
.ll .kj-gba.desk.kj-starter{max-width:640px}
/* ===== GBA app chrome ===== */
.ll.gba-app .nav::before{display:none}
.ll.gba-app{--gba-ink:#2A3348;--gba-red:#E8584A;background-color:#5FA8D8;background-image:repeating-linear-gradient(135deg,#6FB8E6 0 12px,#5FA8D8 12px 24px);min-height:100vh}
.ll.gba-app .page{background:transparent}
.ll.gba-app .page{padding-bottom:calc(110px + env(safe-area-inset-bottom,0px))}
.ll.gba-app .nav{pointer-events:auto;padding:4px 0 env(safe-area-inset-bottom,0px);background:#2A3348;box-shadow:inset 0 4px 0 #1A2030;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:stretch}
.ll.gba-app .navb{max-width:none;border:0;padding:10px 0 9px;gap:6px;color:#C8D2DE;font:9px Silkscreen,monospace;letter-spacing:.3px;justify-content:flex-start}
.ll.gba-app .navb.on{color:#F4C20D;background:#3A4560;box-shadow:inset 0 4px 0 #F4C20D}
.ll.gba-app .navb svg{flex:none}
.ll.gba-app .nav-today,.ll.gba-app .nav-today.on{background:none;box-shadow:none;padding-top:6px}
.ll.gba-app .nav-disc{width:40px;height:40px;margin:0;border:0;border-radius:0;background:#E8584A;color:#FFF;gap:0;box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset -4px -4px 0 #A8322A,inset 4px 4px 0 #FF8A7A}
.ll.gba-app .nav-today.on .nav-disc{background:#E8584A;box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset -4px -4px 0 #A8322A,inset 4px 4px 0 #FF8A7A,0 -8px 0 #F4C20D,0 8px 0 #F4C20D,-8px 0 0 #F4C20D,8px 0 0 #F4C20D}
.ll.gba-app .nav-today{gap:8px}
.ll.gba-app .topbar{background:#E8584A;border:0;box-shadow:inset 0 -4px 0 #A8322A}
.ll.gba-app .topbar-in{min-height:80px;box-sizing:border-box;padding:0 32px 4px;gap:28px}
.ll.gba-app .topbar-logo{font:700 22px Silkscreen,monospace;letter-spacing:1px;color:#FFF;text-shadow:3px 3px 0 #A8322A}
.ll.gba-app .topbar-nav{gap:4px;padding:6px 3px;align-items:center}
.ll.gba-app .topb{border-radius:0;padding:9px 14px;font:13px Silkscreen,monospace;letter-spacing:1px;color:#FFE2DC;text-transform:uppercase}
.ll.gba-app .topb:hover{background:rgba(255,255,255,.14);color:#FFF}
.ll.gba-app .topb.on{background:#F8F4E8;color:#2A3348;font-weight:700;margin:0 3px;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348,inset 0 -3px 0 #D8CCB0}
.ll.gba-app .dm-btn img{border-radius:0;width:40px;height:40px;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348}
.ll.gba-app .dm-btn.open img,.ll.gba-app .dm-btn:focus-visible img{box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348,0 0 0 6px #F8F4E8}
.ll .kj-gba .gba-bar.has-back{grid-template-columns:44px 1fr 44px}
.ll .kj-gba .gba-bar{grid-template-columns:1fr auto 1fr}
.ll .kj-gba .gba-bar .gba-title{text-align:center;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ll .gba-back{width:36px;height:36px;padding:0;display:flex;align-items:center;justify-content:center;background:#FFF;color:#2A3348;text-shadow:none;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348}
.ll .gba-demo{display:flex;align-items:center;gap:12px;padding:12px 16px}
.ll .gba-demo p{margin:0;flex:1;font:18px/1.1 "Jersey 10",monospace;color:#2A3348}
.ll .gba-demo-arrow{color:#E8584A}
.ll .kj-gba .gba-demo .gba-demo-btn,.ll .gba-demo .gba-demo-btn{width:auto;flex:none;margin:3px;padding:8px 12px;font:11px Silkscreen,monospace;letter-spacing:1px;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348,inset 0 -4px 0 #E0B84A}
/* desktop: the page title is a cream strip under the red header */
.ll.desk .kj-gba .gba-bar{margin:0 4px;background:#F8F4E8;box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset 0 0 0 4px #8FB4E8;padding:12px 16px;display:flex;align-items:center;gap:16px}
.ll.desk .kj-gba .gba-bar>span:first-child{display:none}
.ll.desk .kj-gba .gba-bar .gba-title{flex:1;text-align:left;font:700 20px Silkscreen,monospace;letter-spacing:2px;color:#2A3348;text-shadow:none}
.ll.desk .kj-gba .gba-bar .gba-barnum{color:#2A3348;text-shadow:none}
.ll.desk .page>.kj-gba:first-child .gba-bar{margin-top:0;padding-top:12px}
/* shop */
.ll .shop-coins{display:inline-flex;align-items:center;gap:6px;font:20px "Jersey 10",monospace;color:#FFF}
.ll.desk .shop-coins{color:#2A3348}
.ll .shop-soon{padding:20px 18px;display:flex;flex-direction:column;gap:12px}
.ll .shop-soon h2{margin:0;font:700 17px Silkscreen,monospace;letter-spacing:2px}
.ll .shop-soon p{margin:0;font:19px/1.25 "Jersey 10",monospace}
.ll .shop-bal{display:flex;align-items:center;gap:8px;font:18px "Jersey 10",monospace;color:#5E6880}
.ll .shop-bal b{font:32px "Jersey 10",monospace;color:#2A3348;font-weight:400}
.ll.desk .shop-gba{max-width:720px;margin:0 auto;width:100%}
/* ===== GBA skin shared by every screen (.me-gba scope) ===== */
.ll .me-gba h2,.ll .me-gba h3{font-family:Silkscreen,monospace;font-weight:700;letter-spacing:1px;color:var(--gba-ink)}
.ll .me-gba .chip{border-radius:0;font:10px Silkscreen,monospace;letter-spacing:.5px;padding:3px 7px;text-transform:uppercase;margin:2px;box-shadow:0 -2px 0 rgba(0,0,0,.25),0 2px 0 rgba(0,0,0,.25),-2px 0 0 rgba(0,0,0,.25),2px 0 0 rgba(0,0,0,.25)}
.ll .me-gba .notice{border:0;border-radius:0;background:#FFE08A;color:var(--gba-ink);box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink);margin:3px 7px;padding:10px 14px}
.ll .me-gba .notice.warn{background:#FFD0C8}
.ll .me-gba .notice p{font-size:17px}
.ll .me-gba select.inp{font:19px "Jersey 10",monospace;text-align:left;padding:0 12px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink);margin:2px}
.ll .me-gba .field{color:#5E6880}
.ll .me-gba details summary{font:11px Silkscreen,monospace;color:#4A78C8;cursor:pointer}
.ll .me-gba .link,.ll .me-gba a.exlink{color:var(--gba-ink);text-decoration:none}
.ll .me-gba .tag{font:10px Silkscreen,monospace;letter-spacing:.5px;padding:2px 6px;text-transform:uppercase}
.ll .me-gba .row{gap:10px}
/* ===== Train (today) ===== */
.ll .today-top{padding:14px 16px;display:flex;flex-direction:column;gap:14px}
.ll .today-pills{display:flex;flex-wrap:wrap;gap:12px}
.ll .today-pill{border:0;background:#FFF;color:var(--gba-ink);padding:8px 14px;margin:2px;font:700 12px Silkscreen,monospace;cursor:pointer;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .today-pill.on{background:#FFE08A}
.ll .today-meta{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.ll .today-deload{display:flex;align-items:center;gap:8px;border:0;background:none;padding:0;font:11px Silkscreen,monospace;color:var(--gba-ink);cursor:pointer}
.ll .today-knob{width:34px;height:18px;background:#E4E8EE;box-shadow:0 0 0 2px var(--gba-ink);position:relative;margin:2px}
.ll .today-knob::after{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;background:#8FA0B8}
.ll .today-deload.on .today-knob{background:#A8C8F0}
.ll .today-deload.on .today-knob::after{left:18px;background:#4A78C8}
.ll .today-prog{display:flex;align-items:center;gap:10px;flex:1;min-width:160px}
.ll .today-lbl{font:11px Silkscreen,monospace;color:#5E6880}
.ll .today-bar{flex:1;height:10px;background:#E4E8EE;position:relative;margin:2px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .today-bar i{position:absolute;left:0;top:0;bottom:0;background-image:repeating-linear-gradient(90deg,#3FA34D 0 8px,transparent 8px 10px)}
.ll .today-num{font:20px "Jersey 10",monospace}
.ll .today-top .me-card-team{margin-top:0}
.ll .today-gba .today-cards{display:flex;flex-direction:column;gap:22px}
.ll .today-gba .card.ex{padding:16px 18px 12px}
.ll .today-gba .card.ex.complete{box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 4px #7FC888}
.ll .today-gba .card.ex.goal-hit{box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 4px #F0C040}
.ll .today-gba .ex-title h3{margin:0;font:700 15px/1.3 Silkscreen,monospace;letter-spacing:1px;text-transform:uppercase}
.ll .today-gba .ex-title p{margin:4px 0 0;font:11px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .today-gba .wb-plain{border-bottom:4px solid var(--gba-ink);color:var(--gba-ink)}
.ll .today-gba .wb-n{font:46px/.9 "Jersey 10",monospace}
.ll .today-gba .wb-u{font:11px Silkscreen,monospace}
.ll .today-gba .why{margin:10px 0 4px;align-items:center}
.ll .today-gba .why p,.ll .today-gba .lastline{font:17px "Jersey 10",monospace}
.ll .today-gba .lastline .strong{color:#5E6880}
.ll .today-gba .setrow{gap:6px;padding:4px 0}
.ll .today-gba .setrow.done{background:#E6F2E2;margin:0 -8px;padding:4px 8px}
.ll .today-gba .setn{font:12px Silkscreen,monospace;color:#5E6880;width:14px}
.ll .today-gba .setrow .inp{height:38px;width:44px;padding:0;margin:2px;font:22px "Jersey 10",monospace;text-align:center;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .today-gba .setrow .inp.w{width:52px}
.ll .today-gba .setrow.done .inp{background:#FFF}
.ll .today-gba .setrow>.muted{font:9px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .today-gba .step{width:30px;height:34px;border:0;border-radius:0;background:#E4E8EE;color:var(--gba-ink);margin:2px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .today-gba .check{width:40px;height:40px;border:0;border-radius:0;background:#FFF;margin:3px 3px 3px auto;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink)}
.ll .today-gba .check.on{background:#3FA34D;color:#FFF}
.ll .today-gba .timerbtn{border-radius:0;border:0;background:#FFF;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink);margin:2px}
.ll .today-gba .prevline{font:15px "Jersey 10",monospace}
.ll .today-gba .more summary{font:11px Silkscreen,monospace;color:#4A78C8}
.ll .today-gba .more-body .btn{font-size:11px;min-height:40px}
.ll .today-add{padding:14px 16px}
.ll .today-add .field{display:flex;flex-direction:column;gap:8px;font:11px Silkscreen,monospace;color:#5E6880}
.ll .today-add .inp{height:42px}
.ll .kj-gba .today-finish{justify-content:center;background:#E8584A;color:#FFF;font:700 15px Silkscreen,monospace;letter-spacing:2px;padding:16px;box-shadow:0 -4px 0 var(--gba-ink),0 4px 0 var(--gba-ink),-4px 0 0 var(--gba-ink),4px 0 0 var(--gba-ink),inset 0 -4px 0 #A8322A}
.ll .today-gba>.card:not(.ex){margin:0 4px}
.ll.desk .today-gba{max-width:1040px;margin:0 auto;width:100%;gap:22px}
.ll.desk .today-gba .today-cards{display:grid;grid-template-columns:1fr 1fr;gap:26px;align-items:start}
/* ===== Dashboard ===== */
.ll .home-gba{gap:22px}
.ll .home-gba .home-head{display:flex;flex-direction:column;gap:22px}
.ll .home-top{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:28px}
.ll .home-top .me-card{padding:16px 18px}
.ll .home-team{padding:12px 18px;display:flex;align-items:center}
.ll .home-team .me-card-team{margin:0;padding:0;border:0}
.ll .home-gstats{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:20px;margin:0}
.ll .home-gstats .me-gstat{justify-content:center;padding:14px 8px}
.ll .home-gstats .me-gstat.hit{box-shadow:0 -4px 0 0 var(--gba-ink),0 4px 0 0 var(--gba-ink),-4px 0 0 0 var(--gba-ink),4px 0 0 0 var(--gba-ink),inset 0 0 0 4px #F0C040}
.ll.desk .home-gba{max-width:1240px;margin:0 auto;width:100%}
.ll .home-gba .dash-custom{font:11px Silkscreen,monospace;color:var(--gba-ink);background:#FFF;border:0;border-radius:0;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink);padding:10px 14px;align-self:center}
/* ===== calendar, month bars, activity (GBA) ===== */
.ll .me-gba .cal-title{font:700 15px Silkscreen,monospace;letter-spacing:2px;text-transform:uppercase}
.ll .me-gba .cal-nav{border:0;border-radius:0;background:#FFF;width:32px;height:32px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink);margin:2px}
.ll .me-gba .cal-nav:disabled{background:#E4E8EE}
.ll .me-gba .cal-h{font:11px Silkscreen,monospace;color:#5E6880}
.ll .me-gba .cal-grid{gap:6px}
.ll .me-gba .cal-d{aspect-ratio:auto;height:40px;border-radius:0;border:0;background:#E4E8EE;font:21px "Jersey 10",monospace;color:var(--gba-ink);margin:2px;box-shadow:0 0 0 2px #C8D2DE}
.ll .me-gba .cal-d.lift{background:var(--gba-ink);color:#FFF;box-shadow:0 0 0 2px #1A2030}
.ll .me-gba .cal-d.run{background:#FFF;box-shadow:0 0 0 3px var(--gba-ink)}
.ll .me-gba .cal-d.both{background:#4A78C8;color:#FFF;padding:0;border:0;box-shadow:0 0 0 2px #1A2030}
.ll .me-gba .cal-d.today{background:#FFE08A;box-shadow:0 0 0 3px #E8584A}
.ll .me-gba .cal-d.lift.today{background:var(--gba-ink);box-shadow:0 0 0 3px #E8584A}
.ll .me-gba .cal-d.vac::before{border-radius:0}
.ll .me-gba .cal-d.sel{outline:3px solid #E8584A;outline-offset:2px}
.ll .me-gba .cal-steps{border-radius:0;height:3px;background:#3FA34D}
.ll .me-gba .legend{font:16px "Jersey 10",monospace;color:var(--gba-ink)}
.ll .me-gba .legend i{border-radius:0}
.ll .me-gba .legend i.dot-lift{background:var(--gba-ink)}
.ll .me-gba .legend i.dot-both{background:#4A78C8;border:0}
.ll .me-gba .legend i.dot-run{background:#FFF;border:2px solid var(--gba-ink)}
.ll .me-gba .legend i.dot-steps{background:#3FA34D;border-radius:0}
.ll .me-gba .home-ms-t{border:0;border-radius:0;background:#FFF;margin:3px;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink);align-items:center}
.ll .me-gba .home-ms-t b{font:28px/1 "Jersey 10",monospace;font-weight:400}
.ll .me-gba .home-ms-t .small{font:10px Silkscreen,monospace;color:#5E6880;text-transform:uppercase;order:2}
.ll .me-gba .home-wb-bars{border-bottom:3px solid var(--gba-ink)}
.ll .me-gba .home-mb .home-wb-col i{background:var(--gba-ink);border-radius:0;box-shadow:inset 0 6px 0 #4A5570}
.ll .me-gba .home-mb .home-wb-col:hover i:not(.cur){background:#4A5570}
.ll .me-gba .home-wb-col i.cur{background:repeating-linear-gradient(135deg,#C8D2DE 0 4px,transparent 4px 8px);box-shadow:inset 0 0 0 3px var(--gba-ink);border-radius:0}
.ll .me-gba .home-mb-n{font:16px "Jersey 10",monospace}
.ll .me-gba .home-wb-x span{font:9px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .me-gba .home-wb-x span.on{color:var(--gba-ink)}
.ll .me-gba .card h2.disp,.ll .me-gba h2.disp{font:700 15px Silkscreen,monospace;letter-spacing:2px;text-transform:uppercase}
/* ===== Exercises ===== */
.ll .me-gba .ex-top{gap:14px}
.ll .me-gba .ex-search{border:0;border-radius:0;background:#FFF;margin:2px;padding:0 12px;min-height:44px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink);color:#8FA0B8}
.ll .me-gba .ex-search input{font:20px "Jersey 10",monospace;color:var(--gba-ink)}
.ll .me-gba .ex-top .iconbtn{width:44px;height:44px;background:#FFE08A}
.ll .exs-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 3px}
.ll .exs-segb{border:0;background:#E4E8EE;color:var(--gba-ink);padding:9px 0;margin:2px;font:11px Silkscreen,monospace;text-transform:uppercase;cursor:pointer;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .exs-segb.on{background:#FFE08A;font-weight:700}
.ll .exs-grp{position:relative;padding:18px 16px 4px;margin-top:12px}
.ll .exs-grp-t{position:absolute;top:-14px;left:14px;margin:0;background:#E8584A;color:#FFF;font:700 11px Silkscreen,monospace;letter-spacing:1px;padding:4px 10px;box-shadow:0 0 0 3px var(--gba-ink)}
.ll .exs-grp .ex-list{background:none;border:0;border-radius:0}
.ll .me-gba .ex-item{border-top:3px dotted #C8D2DE;padding:12px 4px;color:var(--gba-ink)}
.ll .me-gba .ex-item:first-child{border-top:0}
.ll .me-gba .ex-item svg{color:var(--gba-ink)}
.ll .me-gba .ex-nm{font:700 12px/1.35 Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .ex-sub{font:16px "Jersey 10",monospace;color:#5E6880}
.ll .exs-gba>.muted{margin:0 4px}
/* desktop table + shared sidebar */
.ll.desk .exsd-gba,.ll.desk .medd-gba{max-width:1240px;margin:0 auto;width:100%}
.ll .me-gba .md-wrap{gap:28px}
.ll .me-gba .md-side{top:100px;gap:20px;padding:4px}
.ll .me-gba .md-side .ex-search{min-height:42px}
.ll .me-gba .md-h{font:11px Silkscreen,monospace;color:#5E6880;letter-spacing:.5px}
.ll .me-gba .md-opt{border-radius:0;font:18px "Jersey 10",monospace;color:var(--gba-ink);padding:5px 8px}
.ll .me-gba .md-opt:hover{background:#E4E8EE}
.ll .me-gba .md-opt.on,.ll .me-gba .md-opt.sel{background:#FFE08A;color:var(--gba-ink);font-weight:400;box-shadow:0 0 0 2px var(--gba-ink);margin:2px 0}
.ll .me-gba .md-opt b{font-weight:400;color:#5E6880}
.ll .me-gba .md-dot{border-radius:0}
.ll .me-gba .dash-btn{border:0;border-radius:0;background:#FFE08A;color:var(--gba-ink);font:700 12px Silkscreen,monospace;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink),inset 0 -4px 0 #E0B84A;margin:3px}
.ll .me-gba .exd-card{position:relative;margin:12px 4px 0;padding:22px 18px 12px}
.ll .me-gba .exd-card .card-head .small{font:11px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .me-gba .exd-cols{font:11px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .me-gba .exd-list{border:0;border-radius:0}
.ll .me-gba .exd-row{background:none;border-top:3px dotted #C8D2DE;font:18px "Jersey 10",monospace;color:var(--gba-ink)}
.ll .me-gba .exd-row:hover{background:#FFF6D6}
.ll .me-gba .exd-nm>b,.ll .me-gba .exd-nm>span:first-child{font:700 12px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .exd-nm>span+span,.ll .me-gba .exd-last>span+span{font:15px "Jersey 10",monospace;color:#5E6880;text-transform:none}
.ll .me-gba .exd-chip{border-radius:0;background:#8FA0B8;color:#FFF;font:10px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .exd-md,.ll .me-gba .home-md,.ll .me-gba .md-ic{border-radius:0!important}
.ll .me-gba .act-c{border-radius:0}
.ll .me-gba .card .card{background:none;box-shadow:none;margin:0;padding:0}
/* ===== Exercise page, medal badges, modals ===== */
.ll .kj-gba .gba-title.long{font-size:15px;white-space:normal;line-height:1.25;text-overflow:clip}
.ll .exp-types{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.ll .me-gba .kj-type.sm{height:20px;padding:0 7px;font:10px Silkscreen,monospace;border-radius:0;color:#FFF;display:inline-flex;align-items:center;text-transform:uppercase;box-shadow:0 -2px 0 rgba(0,0,0,.35),0 2px 0 rgba(0,0,0,.35),-2px 0 0 rgba(0,0,0,.35),2px 0 0 rgba(0,0,0,.35);margin:2px}
.ll .me-gba .exp-equip{background:#D8A820;color:var(--gba-ink)}
.ll .me-gba .mbadges{background:#FFF;border:0;border-radius:0;box-shadow:0 0 0 3px var(--gba-ink);margin:3px}
.ll .me-gba .mbadge{border-color:#C8D2DE}
.ll .me-gba .mb-disc{border-radius:0;width:32px;height:32px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink);margin:2px 2px 6px}
.ll .me-gba .mb-num{font:28px/1 "Jersey 10",monospace;font-weight:400}
.ll .me-gba .mb-label{font:10px Silkscreen,monospace;text-transform:uppercase;color:#5E6880}
.ll .me-gba .mb-bar{height:8px;border-radius:0;box-shadow:0 0 0 2px var(--gba-ink);margin-top:8px;background:#E4E8EE}
.ll .me-gba .mb-bar i{border-radius:0;background-image:repeating-linear-gradient(90deg,transparent 0 6px,rgba(255,255,255,.55) 6px 8px)}
.ll .me-gba .mb-next{font:14px "Jersey 10",monospace}
.ll .me-gba .ex-meta{font:18px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .more-body.ex-actions>.btn,.ll .me-gba .more-body.ex-actions .btn{font-size:11px}
.ll .me-gba .hist-foot .btn{font-size:11px}
.ll .me-gba table th{text-transform:uppercase}
.ll .me-gba table td:first-child{white-space:nowrap}
/* modals: cream window with a red title */
.ll.gba-app .set-modal{background:#F8F4E8;border:0;border-radius:0;box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset 0 0 0 4px #8FB4E8,0 24px 60px rgba(0,0,0,.35);color:#2A3348;font-family:"Jersey 10",monospace;--gba-ink:#2A3348}
.ll.gba-app .modal-head{background:#E8584A;box-shadow:inset 0 -4px 0 #A8322A;margin:-22px -24px 14px;padding:14px 24px 16px}
.ll.gba-app .modal-head .cat-title,.ll.gba-app .modal-head .ttl-edit{font:700 20px Silkscreen,monospace;letter-spacing:1px;color:#FFF;text-shadow:3px 3px 0 #A8322A;text-transform:uppercase}
.ll.gba-app .modal-head .iconbtn{border:0;border-radius:0;background:#FFF;color:#2A3348;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348}
.ll.gba-app .set-modal .kj-gba{gap:22px}
.ll.gba-app .set-modal-x{border-radius:0;background:#FFF;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348}
/* ===== Day page ===== */
.ll .kj-gba .gba-bar.has-back:has(.day-arrows){grid-template-columns:90px 1fr 90px}
.ll .gba-bar .day-arrows{display:flex;gap:10px;justify-content:flex-end}
.ll .me-gba .day-arrows .iconbtn{width:32px;height:32px;margin:3px}
.ll .me-gba .day-arrows .iconbtn.off{opacity:.45}
.ll .me-gba .day-date{font:11px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .me-gba .page-title{font:700 24px Silkscreen,monospace;letter-spacing:2px;text-transform:uppercase;margin:6px 0 8px}
.ll .me-gba .day-steps{font:18px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .dayrow{border-bottom:3px dotted #C8D2DE;color:var(--gba-ink)}
.ll .me-gba .dayrow .small.strong{font:700 12px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .dayrow .small.muted{font:18px "Jersey 10",monospace;color:#3A4560}
.ll.desk .day-gba.desk{max-width:720px;margin:0 auto;width:100%}
/* ===== Medals ===== */
.ll .me-gba .viewseg,.ll .med-gba .seg{margin:0 3px}
.ll .me-gba .tally{gap:12px;margin:0 3px}
.ll .me-gba .tally-c{border:0;border-radius:0;margin:3px;padding:12px 6px;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink),inset 0 -5px 0 rgba(0,0,0,.2),inset 0 4px 0 rgba(255,255,255,.3)}
.ll .me-gba .tally-c.on{outline:0;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink),inset 0 -5px 0 rgba(0,0,0,.2),0 0 0 7px #FFE08A}
.ll .me-gba .tally-n{font:34px/1 "Jersey 10",monospace;color:#FFF;text-shadow:2px 2px 0 rgba(0,0,0,.25)}
.ll .me-gba .tally-c .small{font:10px Silkscreen,monospace;color:#FFF;text-transform:uppercase}
.ll .me-gba .medal-tools .field{display:flex;align-items:center;gap:10px;font:11px Silkscreen,monospace;color:var(--gba-ink);text-transform:uppercase}
.ll .me-gba .medal-tools select.inp{flex:1;min-height:40px}
.ll .me-gba .medal-head h3,.ll .me-gba .md-card-h a{font:700 13px Silkscreen,monospace;letter-spacing:1px;text-transform:uppercase;color:var(--gba-ink)}
.ll .me-gba .sorttag{font:11px Silkscreen,monospace;color:#5E6880}
.ll .me-gba .mrow{grid-template-columns:28px 54px minmax(0,1fr) 110px}
.ll .me-gba .mrow .mb-disc{width:24px;height:24px;margin:2px}
.ll .me-gba .mrow-n{font:22px "Jersey 10",monospace;font-weight:400}
.ll .me-gba .mrow .mb-bar{height:10px}
.ll .me-gba .mrow-x{font:15px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .mdetail-bar,.ll .me-gba .mdetail-bar i{border-radius:0}
.ll .me-gba .md-view{border:0;border-radius:0;background:#F8F4E8;margin:4px;box-shadow:0 -4px 0 var(--gba-ink),0 4px 0 var(--gba-ink),-4px 0 0 var(--gba-ink),4px 0 0 var(--gba-ink),inset 0 0 0 4px #8FB4E8;color:var(--gba-ink)}
.ll .me-gba .md-view.on{background:#FFE08A;box-shadow:0 -4px 0 var(--gba-ink),0 4px 0 var(--gba-ink),-4px 0 0 var(--gba-ink),4px 0 0 var(--gba-ink),inset 0 0 0 4px #E0B84A}
.ll .me-gba .md-view-ic{border-radius:0;box-shadow:0 0 0 2px var(--gba-ink)}
.ll .me-gba .md-view-t b{font:700 14px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .md-view-t .small,.ll .me-gba .md-pts .small{font:16px "Jersey 10",monospace}
.ll .me-gba .md-pts b{font:28px "Jersey 10",monospace;font-weight:400}
.ll .me-gba .md-pbar{height:10px;border-radius:0;box-shadow:0 0 0 2px var(--gba-ink);margin:10px 2px 2px}
.ll .me-gba .md-pbar i{border-radius:0;background-image:repeating-linear-gradient(90deg,#F0C040 0 8px,transparent 8px 10px);background-color:transparent}
.ll .me-gba .md-list{gap:26px}
.ll .me-gba .md-card{margin:4px}
.ll .me-gba .md-note,.ll .me-gba .medal-note,.ll .me-gba .tier-note{font:16px "Jersey 10",monospace}
/* achievements */
.ll .me-gba .ach-card,.ll .me-gba .achc{border-radius:0}
/* ===== Settings, routines ===== */
.ll .set-gba:not(.in-modal)>.back,.ll .set-gba:not(.in-modal)>.cat-title,.ll .set-gba .rl-title,.ll .rp-gba>.back{display:none}
.ll .set-gba.in-modal .cat-title{font:700 18px Silkscreen,monospace;letter-spacing:2px;text-transform:uppercase;color:var(--gba-ink)}
.ll .me-gba .set-acct{border:0;border-radius:0;background:#F8F4E8;margin:4px;padding:14px 16px;color:var(--gba-ink);box-shadow:0 -4px 0 var(--gba-ink),0 4px 0 var(--gba-ink),-4px 0 0 var(--gba-ink),4px 0 0 var(--gba-ink),inset 0 0 0 4px #8FB4E8}
.ll .me-gba .set-acct img{border-radius:0;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink)}
.ll .me-gba .set-acct-n{font:700 15px Silkscreen,monospace;text-transform:uppercase;letter-spacing:1px}
.ll .me-gba .set-acct-e,.ll .me-gba .set-acct-s{font:17px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .set-grp-h,.ll .me-gba .sec-h{font:11px Silkscreen,monospace;color:var(--gba-ink);letter-spacing:.5px;text-transform:uppercase;margin:6px 4px 10px}
.ll .me-gba .sec-h span+span{color:#5E6880}
.ll .me-gba .menu,.ll .me-gba .rlist{border:0;border-radius:0;background:#F8F4E8;margin:4px;padding:2px 16px;box-shadow:0 -4px 0 var(--gba-ink),0 4px 0 var(--gba-ink),-4px 0 0 var(--gba-ink),4px 0 0 var(--gba-ink),inset 0 0 0 4px #8FB4E8;overflow:visible}
.ll .me-gba .menurow{background:none;border:0;border-top:3px dotted #C8D2DE;border-radius:0;padding:13px 4px;color:var(--gba-ink)}
.ll .me-gba .menurow:first-child{border-top:0}
.ll .me-gba .menu-t{font:700 13px Silkscreen,monospace;letter-spacing:1px;text-transform:uppercase}
.ll .me-gba .menu-v{font:17px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .menurow.danger .menu-t{color:#C8302C}
.ll .me-gba .rrow{background:none;border:0;border-top:3px dotted #C8D2DE;border-radius:0;color:var(--gba-ink)}
.ll .me-gba .rrow:first-child{border-top:0}
.ll .me-gba .rr-nm{font:700 14px Silkscreen,monospace;text-transform:uppercase;letter-spacing:1px}
.ll .me-gba .rr-sub{font:17px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .pg-card,.ll .me-gba .pg-row{border-radius:0}
.ll .me-gba .pg-nm{font:700 14px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .pg-cur{border-radius:0;font:10px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .pg-row{border:0;background:#FFF;margin:3px;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink)}
.ll .me-gba .rp-head .page-title{font-size:20px}
.ll .me-gba .switchrow .switch,.ll .me-gba .switch{border:0;border-radius:0;background:#FFF;box-shadow:0 0 0 2px var(--gba-ink);margin:2px}
.ll .me-gba .switch .knob,.ll .me-gba .switch .knob::after{border-radius:0}
.ll .me-gba .field-l{font:11px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .dbr-chip{border-radius:0;font:18px "Jersey 10",monospace}
/* ===== Trainer calendar ===== */
.ll .me-cal>.card{margin:0 4px}
.ll .me-gba .me-cal .stats{margin:12px 0 0}
.ll.desk .me-gba .me-cal>.card{display:grid;grid-template-columns:200px minmax(0,1fr);column-gap:32px;align-items:start;padding:20px 22px}
.ll.desk .me-gba .me-cal>.card>h2{grid-column:1/-1}
.ll.desk .me-gba .me-cal>.card>.stats{grid-column:1;grid-row:2/span 4;display:flex;flex-direction:column;gap:14px;margin-top:14px}
.ll.desk .me-gba .me-cal>.card>:not(h2):not(.stats){grid-column:2}
.ll .me-gba :is(button,.btn,.inp,.card,section,a,label,img,select,input,.notice,.set-acct){border-radius:0}
/* ===== Routines (desktop) ===== */
.ll.desk .rtd-gba{max-width:1240px;margin:0 auto;width:100%}
.ll .me-gba .rt-sh{font:11px Silkscreen,monospace;color:var(--gba-ink)}
.ll .me-gba .rt-srow{border:0;border-radius:0;background:#F8F4E8;margin:4px;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink)}
.ll .me-gba .rt-srow.on{background:#FFE08A;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink),inset 0 -4px 0 #E0B84A}
.ll .me-gba .rt-sbtn{color:var(--gba-ink)}
.ll .me-gba .rt-num{border-radius:0;background:var(--gba-ink);color:#FFF;font:12px Silkscreen,monospace}
.ll .me-gba .rt-st b,.ll .me-gba .rt-st>span:first-child{font:700 13px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .rt-st .small,.ll .me-gba .rt-st>span+span{font:16px "Jersey 10",monospace;color:#5E6880}
.ll .me-gba .rt-title{font:700 24px Silkscreen,monospace;letter-spacing:2px;text-transform:uppercase}
.ll .me-gba .rt-stat{border:0;border-radius:0;background:#F8F4E8;margin:4px;align-items:center;box-shadow:0 -4px 0 var(--gba-ink),0 4px 0 var(--gba-ink),-4px 0 0 var(--gba-ink),4px 0 0 var(--gba-ink),inset 0 0 0 4px #8FB4E8}
.ll .me-gba .rt-stat b{font:30px/1 "Jersey 10",monospace;font-weight:400}
.ll .me-gba .rt-stat .small,.ll .me-gba .rt-stat span{font:10px Silkscreen,monospace;color:#5E6880;text-transform:uppercase;order:2}
.ll .me-gba .rt-cols{font:11px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .me-gba .rt-exrow,.ll .me-gba .rt-ex{border-color:#C8D2DE}
.ll .me-gba .rt-ex{border-bottom:3px dotted #C8D2DE;background:none;border-radius:0}
.ll .me-gba .rt-c-nm b,.ll .me-gba .rt-c-nm>span:first-child{font:700 12px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .rt-exbtn{font:17px "Jersey 10",monospace;color:var(--gba-ink)}
.ll .me-gba .goalchip{border-radius:0;background:#8FA0B8;color:#FFF;font:11px Silkscreen,monospace}
.ll .me-gba .rt-mbar,.ll .me-gba .rt-mbar i{border-radius:0}
.ll .me-gba .home-li{border-bottom:3px dotted #C8D2DE;font:17px "Jersey 10",monospace}
.ll .me-gba .rt-exlist{border:0;border-radius:0}
/* keep the GBA screens light even in dark mode */
.ll.gba-app .me-gba,.ll.gba-app .set-modal{--ink:#2A3348;--muted:#5E6880;--card:#F8F4E8;--paper:#F8F4E8;--line:#C8D2DE;--field:#FFFFFF;--field-line:#2A3348;--track:#E4E8EE;--solid:#2A3348;--on-solid:#FFFFFF;--notice-bg:#FFF6D6;--warn-bg:#FFD0C8;--done-bg:#E6F2E2;--done-line:#3FA34D;color:#2A3348}
.ll .me-card-team.center,.ll .me-toprow .me-card-team{justify-content:center}
.ll .gba-barnum{display:flex;align-items:center;justify-content:flex-end;gap:10px}
.ll .gba-set{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:0;border-radius:0;background:#FFF;color:#2A3348;cursor:pointer;text-shadow:none;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348;margin:3px}
.ll .today-gba .ex-types{margin:8px 0 0}
.ll .me-gba .usernote{background:#FFF6D6;color:#2A3348;border:0;border-radius:0;margin:10px 3px;padding:8px 12px;font:18px/1.2 "Jersey 10",monospace;box-shadow:0 -2px 0 #2A3348,0 2px 0 #2A3348,-2px 0 0 #2A3348,2px 0 0 #2A3348}
.ll .me-gba .usernote .strong{font:11px Silkscreen,monospace;color:#5E6880;margin-right:4px}
/* ===== Trainer tiles (mobile) ===== */
.ll .me-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;padding:0 2px}
.ll .me-tile{aspect-ratio:1/1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-decoration:none;color:#2A3348}
.ll .me-tile:active{background:#FFF6D6}
.ll .me-tile-l{font:700 13px Silkscreen,monospace;letter-spacing:1px}
.ll .me-tile-n{font:19px/1 "Jersey 10",monospace}
.ll .me-tile-n small{font-size:16px;color:#5E6880}
.ll .me-card-av-link{position:relative;text-decoration:none}
.ll .me-card-av-go{position:absolute;right:-7px;bottom:-7px;background:#FFE08A;color:#2A3348;font:9px Silkscreen,monospace;padding:2px 4px;box-shadow:0 0 0 2px #2A3348}
.ll .me-hub .me-card-lbl{display:none}
.ll .me-tiles{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ll .me-tile{aspect-ratio:auto;padding:12px 4px 10px;gap:4px;text-align:center;margin:4px}
.ll .me-tile-l{font:700 10px Silkscreen,monospace;letter-spacing:0}
.ll .me-tile-n{font:17px/1 "Jersey 10",monospace}
.ll .me-tile-n small{font-size:14px}
/* ===== pixel charts ===== */
.ll .me-gba .stp-bars{gap:8px;border-bottom:3px solid #2A3348}
.ll .me-gba .stp-bar{border-radius:0;background:#4A78C8;box-shadow:inset 0 5px 0 #7FA8E8}
.ll .me-gba .stp-bar.hit{background:#3FA34D;box-shadow:inset 0 5px 0 #7FC888}
.ll .me-gba .stp-bar.partial{background:repeating-linear-gradient(135deg,#F4B0A8 0 4px,transparent 4px 8px);box-shadow:inset 0 0 0 3px #E8584A}
.ll .me-gba .stp-bar.partial.hit{background:#3FA34D;box-shadow:inset 0 5px 0 #7FC888,inset 0 0 0 3px #E8584A}
.ll .me-gba .stp-goal{border-top:2px dashed #2A3348;opacity:.55}
.ll .me-gba .stp-x span{font:9px Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .me-gba button.stp-col:focus-visible{border-radius:0}
.ll .me-gba .recharts-text{font-family:Silkscreen,monospace}
.ll .me-gba .recharts-default-tooltip{border-radius:0!important;border:0!important;box-shadow:0 0 0 3px #2A3348;font-family:"Jersey 10",monospace}
/* ===== pixel select menu ===== */
.ll .psel{position:relative;display:flex;align-items:center;gap:12px;margin:0 3px}
.ll .psel-l{font:11px Silkscreen,monospace;color:#2A3348;flex:none}
.ll .psel-btn{flex:1;display:flex;justify-content:space-between;align-items:center;min-height:42px;padding:0 12px;margin:2px;border:0;border-radius:0;background:#FFF;color:#2A3348;font:20px "Jersey 10",monospace;cursor:pointer;box-shadow:0 -2px 0 #2A3348,0 2px 0 #2A3348,-2px 0 0 #2A3348,2px 0 0 #2A3348}
.ll .psel-menu{position:absolute;right:2px;left:auto;top:calc(100% + 8px);z-index:20;min-width:240px;display:flex;flex-direction:column;padding:8px 6px;background:#F8F4E8;box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset 0 0 0 4px #8FB4E8,6px 8px 0 rgba(42,51,72,.35)}
.ll .psel-opt{display:flex;align-items:center;gap:4px;border:0;background:none;text-align:left;padding:9px 10px;font:20px "Jersey 10",monospace;color:#2A3348;cursor:pointer;border-radius:0}
.ll .psel-opt.on{background:#FFE08A}
.ll .psel-opt:active{background:#FFF6D6}
.ll .psel-cur{width:16px;color:#E8584A;font-size:14px}
.ll .me-gba .medal-tools{overflow:visible}
/* medal detail tiers, pixel style */
.ll .me-gba .mdetail{border:0;border-radius:0;background:#FFF;margin:10px 3px 3px;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348}
.ll .me-gba .mdetail-h{font:700 12px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .mdetail-h .muted,.ll .me-gba .mdetail-n,.ll .me-gba .mdetail p{font:16px "Jersey 10",monospace}
.ll .me-gba .mdetail-bar{height:10px;box-shadow:0 0 0 2px #2A3348;margin:12px 2px 8px;background:#E4E8EE}
.ll .me-gba .mdetail-bar i{background-image:repeating-linear-gradient(90deg,transparent 0 6px,rgba(255,255,255,.55) 6px 8px)}
.ll .me-gba .mdetail-tiers{gap:10px;margin-top:16px}
.ll .me-gba .mdetail-t{border:0;border-radius:0;margin:3px;padding:10px 2px;gap:4px;background:#E4E8EE;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348}
.ll .me-gba .mdetail-t.got{border:0;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348,inset 0 -4px 0 rgba(0,0,0,.2),inset 0 3px 0 rgba(255,255,255,.3)}
.ll .me-gba .mdetail-t.next{background:#FFF6D6;box-shadow:0 -3px 0 var(--tc),0 3px 0 var(--tc),-3px 0 0 var(--tc),3px 0 0 var(--tc)}
.ll .me-gba .mdetail-t span.small{font:9px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .mdetail-t b.small{font:18px "Jersey 10",monospace;font-weight:400}
.ll .psel-menu{left:2px;right:auto;min-width:calc(100% - 4px);max-width:calc(100vw - 40px);overflow-y:auto}
.ll .psel .psel-btn{width:100%}
.ll .psel-btn span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}
.ll .psel-btn:disabled{opacity:.5}
.ll .field .psel{margin:4px 0 0}
.ll .me-gba .medal-tools .psel-menu{left:auto;right:2px}
.ll .psel-menu.up{top:auto;bottom:calc(100% + 8px)}
/* weigh-in list (mobile) */
.ll .wl-head,.ll .wl-row{display:grid;grid-template-columns:72px minmax(0,1fr) 72px 84px;align-items:center;gap:6px}
.ll .wl-head{font:10px Silkscreen,monospace;color:#5E6880;padding:6px 2px;border-bottom:3px solid #2A3348}
.ll .wl-head span:nth-child(3){text-align:right}
.ll .wl-row{padding:8px 2px;border-bottom:3px dotted #C8D2DE}
.ll .wl-date{font:11px Silkscreen,monospace;color:#2A3348}
.ll .wl-w{font:24px/1 "Jersey 10",monospace;color:#2A3348}
.ll .wl-w small{font-size:15px;color:#5E6880}
.ll .wl-ch{font:17px "Jersey 10",monospace;text-align:right;color:#8FA0B8}
.ll .wl-ch.up{color:#C8302C}
.ll .wl-ch.down{color:#2F8A3C}
.ll .wl-act{display:flex;justify-content:flex-end;gap:10px}
.ll .wl-btn{width:32px;height:32px;padding:0;margin:2px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:0;background:#FFF;color:#2A3348;cursor:pointer;box-shadow:0 -2px 0 #2A3348,0 2px 0 #2A3348,-2px 0 0 #2A3348,2px 0 0 #2A3348}
.ll .wl-btn.danger{color:#C8302C}
.ll .wl-btn.confirm{width:auto;padding:0 6px;background:#E8584A;color:#FFF;font:10px Silkscreen,monospace}
/* vacation days: sand cell with a pixel palm tree */
.ll .me-gba .cal-d.vac{background:#FFF0C8;color:var(--gba-ink);box-shadow:0 0 0 2px #E0C070;font-weight:400}
.ll .me-gba .cal-d.vac::before{content:"";position:absolute;inset:3px 3px auto auto;width:12px;height:12px;border-radius:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Crect x='2' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='2' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='3' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='4' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='5' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='3' y='6' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='2' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='3' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='4' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='5' y='7' width='1' height='1' fill='%23D8A820'/%3E%3C/svg%3E") center/contain no-repeat;-webkit-mask:none;mask:none}
.ll .me-gba .cal-d.vac.today{box-shadow:0 0 0 3px #E8584A}
.ll .me-gba .cal-d.vac.today::before{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Crect x='2' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='2' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='3' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='4' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='5' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='3' y='6' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='2' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='3' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='4' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='5' y='7' width='1' height='1' fill='%23D8A820'/%3E%3C/svg%3E") center/contain no-repeat}
.ll .me-gba .legend i.dot-vac{width:14px;height:14px;border-radius:0;background:#FFF0C8 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Crect x='2' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='2' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='3' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='4' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='5' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='3' y='6' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='2' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='3' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='4' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='5' y='7' width='1' height='1' fill='%23D8A820'/%3E%3C/svg%3E") center/10px no-repeat;-webkit-mask:none;mask:none;box-shadow:0 0 0 2px #E0C070}
.ll .me-gba .vac-mark{border-radius:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Crect x='2' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='0' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='2' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='6' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='1' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='5' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='2' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='0' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='3' y='3' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='7' y='3' width='1' height='1' fill='%233FA34D'/%3E%3Crect x='4' y='4' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='4' y='5' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='3' y='6' width='1' height='1' fill='%238A5A2B'/%3E%3Crect x='2' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='3' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='4' y='7' width='1' height='1' fill='%23D8A820'/%3E%3Crect x='5' y='7' width='1' height='1' fill='%23D8A820'/%3E%3C/svg%3E") center/contain no-repeat;-webkit-mask:none;mask:none;width:.8em;height:.8em}
/* Day page v2 */
.ll .me-gba .day-date:empty{display:none}
.ll .me-gba .day-title{font:40px/1 "Jersey 10",monospace;letter-spacing:1px;margin:2px 0 0}
.ll .me-gba .day-head{align-items:center}
.ll .day-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0 8px}
.ll .day-tile{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px;margin:3px;background:#FFF;box-shadow:0 -3px 0 #2A3348,0 3px 0 #2A3348,-3px 0 0 #2A3348,3px 0 0 #2A3348}
.ll .day-tile b{font:30px/1 "Jersey 10",monospace;font-weight:400;color:#2A3348}
.ll .day-tile span{font:10px Silkscreen,monospace;color:#5E6880}
.ll .me-gba .dayrow{padding:14px 2px;gap:10px}
.ll .me-gba a.dayrow span.small.strong{font:700 16px/1.3 Silkscreen,monospace;letter-spacing:0}
.ll .me-gba a.dayrow span.small.muted{font:25px "Jersey 10",monospace;color:#2A3348;margin-top:2px}
/* favorite, tokens, release */
.ll .gba-namebtns{display:flex;align-items:center;gap:10px;flex:none}
.ll .gba-fav{width:34px;height:34px;padding:0;border:0;display:flex;align-items:center;justify-content:center;background:#FFF;cursor:pointer;margin:2px;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .gba-fav svg{filter:grayscale(1) opacity(.35)}
.ll .gba-fav.on{background:#FFE08A}
.ll .gba-fav.on svg{filter:none}
.ll .kj-favtag{position:absolute;top:4px;right:4px;line-height:0}
.ll .gba-tokens{display:flex;flex-direction:column;gap:10px;padding:14px 16px}
.ll .gba-release{padding:14px 16px;display:flex;flex-direction:column;gap:12px}
.ll .gba-release p{margin:0;font:19px/1.2 "Jersey 10",monospace;color:var(--gba-ink)}
.ll .gba-sbtn.danger{background:#E8584A;color:#FFF;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink),inset 0 -3px 0 #A8322A}
.ll .gba-btn.gba-releasebtn span{color:#C8302C}
.ll .gba-btn.gba-releasebtn:disabled span{color:#8FA0B8}
.ll .gba-btn:disabled{cursor:default}
.ll .kj-teamtag~.kj-favtag{top:32px;right:8px}
/* GBA popup + toast */
.ll .gba-pop-back{position:fixed;inset:0;z-index:50;background:rgba(26,32,48,.55);display:flex;align-items:center;justify-content:center;padding:24px}
.ll .gba-pop{width:100%;max-width:340px;max-height:calc(100vh - 120px);display:flex;flex-direction:column;background:#F8F4E8;color:#2A3348;padding:14px 12px 12px;box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset 0 0 0 4px #8FB4E8,8px 10px 0 rgba(26,32,48,.45)}
.ll .gba-pop-t{font:700 12px Silkscreen,monospace;letter-spacing:1px;text-transform:uppercase;padding:2px 8px 10px;border-bottom:3px solid #C8D2DE;margin-bottom:6px}
.ll .gba-pop .psel-menu{position:static;min-width:0;max-width:none;max-height:none;box-shadow:none;background:none;padding:0;overflow-y:auto}
.ll .gba-pop .gba-release{display:flex;flex-direction:column;gap:14px;padding:6px 6px 2px}
.ll .gba-pop .gba-release p{margin:0;font:20px/1.2 "Jersey 10",monospace}
.ll .gba-pop .gba-row{justify-content:flex-end}
.ll .psel{position:static}
.ll.gba-app .toast{background:#F8F4E8;color:#2A3348;border:0;border-radius:0;font:19px/1.2 "Jersey 10",monospace;padding:12px 16px;box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset 0 0 0 4px #8FB4E8,6px 8px 0 rgba(26,32,48,.35)}
.ll.gba-app .toast::after{content:" ▼";color:#E8584A;font-size:14px}
.ll .gba-pop .gba-swap{display:flex;flex-direction:column;gap:4px;padding:0;background:none;box-shadow:none}
.ll .gba-pop .gba-swap .gba-copy{padding:8px 6px}
.ll .gba-pop .gba-swap>.gba-sbtn{align-self:stretch;margin:12px 3px 3px;padding:12px}
.ll .gba-pop .gba-confirm{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:4px}
.ll .gba-pop .gba-confirm .gba-sbtn{padding:14px 8px;font-size:13px;margin:3px}

.ll .today-gba .ex-head{display:block}
.ll .today-gba .ex-head::after{content:"";display:block;clear:both}
.ll .today-gba .ex-weight{float:right;margin:0 0 4px 10px}
.ll .today-gba .exw{display:flex;align-items:flex-end;gap:5px;border-bottom:4px solid var(--gba-ink);padding-bottom:4px}
.ll .today-gba .exw-n{font:400 46px/.9 "Jersey 10",monospace}
.ll .today-gba .exw-side{display:flex;flex-direction:column;align-items:center;gap:6px;padding-bottom:4px}
.ll .today-gba .exw-u{font:10px/1 Silkscreen,monospace;color:#5E6880;text-transform:uppercase}
.ll .today-gba .exw-other{display:flex;align-items:center;gap:6px}
.ll .today-gba .wstat{border:0;background:none;padding:4px;margin:-4px;cursor:pointer;line-height:0}
.ll .today-gba .ex-head h3{margin:0 0 6px}
.ll .today-gba .ex-head .ex-types{display:flex;flex-wrap:nowrap;gap:10px;width:max-content;max-width:100%;margin:0;padding:2px}
.ll .today-gba .ex-head .ex-types>*{flex:none;white-space:nowrap}
.ll .today-gba .lastline{margin:8px 0;color:#5E6880}
.ll .today-gba .sets{gap:0;margin-top:0}
.ll .today-gba .setrow{gap:8px;padding:6px 0}
.ll .today-gba .setrow.done{background:none;margin:0;padding:6px 0}
.ll .today-gba .setn{width:12px;flex:none;color:var(--gba-ink);font-size:11px}
.ll .today-gba .setrow .inp{width:38px;height:38px;font-size:24px}
.ll .today-gba .setrow .inp.w{width:52px;height:44px;font-size:28px}
.ll .today-gba .setrow:not(.done) .inp:not(.w){color:#9AA6B8}
.ll .today-gba .setrow .inp::placeholder{color:#9AA6B8;opacity:1}
.ll .today-gba .setrow .inp:disabled,.ll .today-gba .step:disabled{opacity:1}
.ll .today-gba .setrow.done .step{color:#9AA6B8}
.ll .today-gba .setrow .step{width:28px;height:38px;flex:none}
.ll .today-gba .setrow .check{width:38px;height:38px}
.ll .today-gba .setrow>.muted{font-size:12px;flex:none}
.ll .today-gba .setrow>.muted.unit{font-size:10px}
.ll .today-gba .prevline{padding-left:20px;justify-content:flex-start}
.ll .today-gba .more{margin-top:14px}
.ll .today-gba .more summary{display:flex;align-items:center;justify-content:center;gap:8px;list-style:none;padding:11px 16px;margin:3px;background:#FFF;color:var(--gba-ink);font:400 14px Silkscreen,monospace;letter-spacing:1px;cursor:pointer;box-shadow:0 -3px 0 var(--gba-ink),0 3px 0 var(--gba-ink),-3px 0 0 var(--gba-ink),3px 0 0 var(--gba-ink),inset 0 -4px 0 #D6DCE6}
.ll .today-gba .more summary::-webkit-details-marker{display:none}
.ll .today-gba .more summary::before{content:"▶"}
.ll .today-gba .more[open] summary::before{content:"▼"}
.ll .today-gba .more[open] summary{margin-bottom:10px}
@media (max-width:380px){.ll .today-gba .setrow{gap:5px}.ll .today-gba .setrow .inp{width:34px}.ll .today-gba .setrow .inp.w{width:46px}.ll .today-gba .setrow .step{width:25px}.ll .today-gba .card.ex{padding-left:12px;padding-right:12px}}
/* ===== One title bar size on every page ===== */
.ll .kj-gba .gba-bar,.ll .kj-gba .gba-bar.has-back{grid-template-columns:44px minmax(0,1fr) 44px;grid-auto-rows:42px;flex:none}
.ll .kj-gba .gba-bar:has(.day-arrows){grid-template-columns:90px minmax(0,1fr) 90px}
.ll .kj-gba .gba-bar .gba-title{line-height:1.25;overflow:visible}
.ll .gba-bar .gba-set{margin:3px 0 3px 3px}
.ll.desk .kj-gba .gba-bar{min-height:66px;box-sizing:border-box}
/* ===== Graph pages ===== */
.ll .me-gba .card h2.disp.graph-h{font-size:22px;line-height:1.2}
.ll .me-gba .me-cal .card>.stats:first-child{margin-top:0}
/* ===== Train ===== */
.ll .today-gba .ex-head h3{display:flow-root;font-size:19px;line-height:1.3}
.ll .today-gba .ex-head h3 .exlink{display:block}
.ll .today-top .me-card-team{gap:16px;padding-top:0;border-top:0}
.ll .today-top .today-meta+.me-card-team{padding-top:0}
.ll.gba-app .today-top .me-card-mate,.ll.gba-app .today-top .me-card-open{width:84px;height:84px}
.ll .today-top .me-card-open{font-size:30px}
@media (max-width:350px){.ll.gba-app .today-top .me-card-mate,.ll.gba-app .today-top .me-card-open{width:72px;height:72px}}
.ll .today-gba .setrow:not(.done) .inp:not(.w){color:var(--gba-ink)}
.ll .kj-gba .inp:focus::placeholder{color:transparent}
.ll .today-gba .setrow .inp.hit{background:#CFEBC8}
.ll .today-gba .setrow .timerbtn{width:38px;height:38px;color:var(--gba-ink);flex:none}
.ll .today-gba .setrow .timerbtn.on{background:#E8584A;color:#FFF}
.ll .today-gba .setrow .timerbtn:disabled{opacity:1;color:#9AA6B8}
.ll.gba-app .rest{width:min(340px,calc(100vw - 40px));max-width:none;box-sizing:border-box;gap:14px;padding:12px 16px;border-radius:0;background:#F8F4E8;color:#2A3348;z-index:20;bottom:calc(104px + env(safe-area-inset-bottom,0px));box-shadow:0 -4px 0 #2A3348,0 4px 0 #2A3348,-4px 0 0 #2A3348,4px 0 0 #2A3348,inset 0 0 0 4px #8FB4E8,6px 8px 0 rgba(26,32,48,.35)}
.ll .rest-l{font:12px Silkscreen,monospace}
.ll.gba-app .rest-n{font:34px/1 "Jersey 10",monospace;min-width:58px}
.ll .rest-bar{flex:1;height:12px;background:#2A3348;padding:2px;box-sizing:border-box;display:flex}
.ll .rest-bar i{background:#4A9BE8;transition:width 1s linear}
.ll.gba-app .rest .gba-sbtn{padding:10px 12px;margin:2px}
.ll.desk.gba-app .rest{left:50%;right:auto;bottom:28px;transform:translateX(-50%)}
.ll .today-gba .runx .run-body{gap:12px;margin-top:4px}
.ll .today-gba .runx .run-fields{width:100%;flex-wrap:nowrap;gap:12px}
.ll .today-gba .runx .run-fields .field{flex:1 1 0;min-width:0}
.ll .today-gba .runx .inp{border:0;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink);width:calc(100% - 4px);height:42px;margin:2px;box-sizing:border-box;display:flex;align-items:center}
.ll .today-gba .runx .run-acts{display:flex;gap:16px;width:100%}
.ll .today-gba .runx .run-acts .btn{flex:1}
.ll .runs-sw p{margin:6px 0 0}
.ll .runs-sw .swrow{font:700 14px Silkscreen,monospace;text-transform:uppercase}
.ll .me-gba .sw{border-radius:0;box-shadow:0 0 0 2px var(--gba-ink)}
.ll .me-gba .sw::after{border-radius:0;box-shadow:0 0 0 2px var(--gba-ink)}
.ll .me-card-mate{text-decoration:none}
/* ===== Popups sit in the middle, with room around them to tap away ===== */
.ll .gba-pop{max-width:min(290px,calc(100vw - 96px));max-height:min(520px,calc(100vh - 220px))}
.ll .gba-pop:has(.gba-release,.gba-swap){max-width:min(340px,calc(100vw - 56px));max-height:calc(100vh - 120px)}
.ll.gba-app .toast{top:50%;bottom:auto;transform:translate(-50%,-50%);width:max-content;max-width:min(320px,calc(100vw - 72px));box-sizing:border-box;z-index:80;cursor:pointer}
/* ===== Kaiju ===== */
.ll .kj-gba .kj-teamopen{width:100%;box-sizing:border-box}
.ll .kj-gba .kj-tile .kj-favtag,.ll .kj-gba .kj-teamtag~.kj-favtag{top:auto;right:8px;bottom:18px}
.ll.desk .kj-gba .kj-tile .kj-favtag{bottom:23px}
/* ===== Dumbbells ===== */
.ll .me-gba .dbr{gap:12px;margin:20px 0}
.ll .me-gba .dbr-hint{margin:0}
.ll .me-gba .dbr-chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:10px;padding:2px}
.ll .me-gba .dbr-chip{display:flex;align-items:center;gap:7px;min-width:0;height:44px;padding:0 7px;border:0;background:#FFF;color:var(--gba-ink);font:22px "Jersey 10",monospace;box-shadow:0 -2px 0 var(--gba-ink),0 2px 0 var(--gba-ink),-2px 0 0 var(--gba-ink),2px 0 0 var(--gba-ink)}
.ll .me-gba .dbr-chip.on{background:#FFE08A;color:var(--gba-ink);font-weight:400}
.ll .dbr-box{width:18px;height:18px;flex:none;display:flex;align-items:center;justify-content:center;background:#FFF;box-shadow:0 0 0 2px #8FA0B8}
.ll .dbr-chip.on .dbr-box{background:#3FA34D;color:#FFF;box-shadow:0 0 0 2px var(--gba-ink)}
/* ===== Routines and Programs (desktop) ===== */
.ll .rtd-tabs{max-width:420px}
.ll .gba-pop-back{--gba-ink:#2A3348}
.ll .gba-release>.gba-sbtn{padding:12px;margin:2px}
.ll .me-gba .dz-confirm{border-radius:0}
.ll .me-gba .pov-title{font:700 17px Silkscreen,monospace;letter-spacing:1px;text-transform:uppercase}
.ll .page>.kj-gba:first-child .kj-rc .gba-bar{margin-top:0}
.ll.gba-app::before{background:#2A3348;z-index:70}
`;
