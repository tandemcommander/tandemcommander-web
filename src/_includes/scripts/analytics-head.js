(function(){try{
/* Measurement bootstrap (spec 013-analytics-consent, contracts/measurement-events.md).
   Inlined after the language routing, only when a measurement ID is configured.
   Google consent mode, advanced: the tag loads at once with every signal from the
   visitor's stored choice - or "denied" - so without consent it sends only
   anonymous, cookieless pings. Nothing runs off the production hosts or on a page
   that is being redirected to another language (research R4, R5). */
if(window.tcRedirecting){return;}
var cfgEl=document.getElementById('tc-analytics');if(!cfgEl){return;}
var cfg=JSON.parse(cfgEl.textContent);
var allowed=false;for(var i=0;i<cfg.hosts.length;i++){if(cfg.hosts[i]===location.hostname){allowed=true;}}
if(!allowed||!cfg.id){return;}
/* Stored choice (data-model §3): same version, younger than cfg.months months. */
var choice=null;
try{
var c=JSON.parse(localStorage.getItem('tc-consent'));
var m=c&&typeof c.at==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(c.at);
if(m&&c.v===cfg.cv&&typeof c.analytics==='boolean'&&typeof c.ads==='boolean'&&typeof c.personalization==='boolean'){
var until=new Date(Date.UTC(+m[1],+m[2]-1+cfg.months,+m[3]));
if(!isNaN(until.getTime())&&new Date().getTime()<until.getTime()){choice=c;}
}
}catch(e){choice=null;}
/* Global Privacy Control without an explicit choice = refusal; Do Not Track is ignored. */
var a=!!(choice&&choice.analytics),p=!!(choice&&choice.personalization),ads=!!(choice&&(choice.ads||p));
var g=function(on){return on?'granted':'denied';};
window.dataLayer=window.dataLayer||[];
var gtag=window.gtag=function(){window.dataLayer.push(arguments);};
gtag('consent','default',{analytics_storage:g(a),ad_storage:g(ads),ad_user_data:g(ads),ad_personalization:g(p)});
gtag('set','ads_data_redaction',true);
gtag('js',new Date());
gtag('config',cfg.id,{page_language:cfg.lang,cookie_expires:31536000,allow_google_signals:false});
var s=document.createElement('script');s.async=true;
s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.id);
document.head.appendChild(s);
}catch(e){}})();
