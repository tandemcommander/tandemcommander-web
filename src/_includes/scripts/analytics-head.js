(function(){try{
/* Measurement bootstrap (spec 014-analytics-basic-consent, contracts/measurement.md).
   Inlined after the language routing, only when a measurement ID is configured.
   Google consent mode, basic: Google's tag is loaded only after consent - for a
   stored "yes" right here, otherwise by js/consent.js calling tcMeasure.load() on
   Accept. Without consent nothing is loaded and nothing is sent. Nothing runs off
   the production hosts or on a page that is being redirected to another language
   (spec 013 research R4, R5). Advertising stays denied whenever the tag runs. */
if(window.tcRedirecting){return;}
var cfgEl=document.getElementById('tc-analytics');if(!cfgEl){return;}
var cfg=JSON.parse(cfgEl.textContent);
var allowed=false;for(var i=0;i<cfg.hosts.length;i++){if(cfg.hosts[i]===location.hostname){allowed=true;}}
if(!allowed||!cfg.id){return;}
var m=window.tcMeasure={loaded:false,load:function(){
if(m.loaded){window['ga-disable-'+cfg.id]=false;window.gtag('consent','update',{analytics_storage:'granted'});return;}
m.loaded=true;
window.dataLayer=window.dataLayer||[];
var gtag=window.gtag=function(){window.dataLayer.push(arguments);};
gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('set','ads_data_redaction',true);
gtag('js',new Date());
gtag('config',cfg.id,{page_language:cfg.lang,cookie_expires:31536000,allow_google_signals:false,allow_ad_personalization_signals:false});
var s=document.createElement('script');s.async=true;
s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.id);
document.head.appendChild(s);
}};
/* Stored choice (data-model §3): same version, younger than cfg.months months, "yes". */
var c=null;try{c=JSON.parse(localStorage.getItem('tc-consent'));}catch(e){c=null;}
var d=c&&typeof c.at==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(c.at);
if(d&&c.v===cfg.cv&&c.analytics===true){
var until=new Date(Date.UTC(+d[1],+d[2]-1+cfg.months,+d[3]));
if(!isNaN(until.getTime())&&new Date().getTime()<until.getTime()){m.load();}
}
}catch(e){}})();
