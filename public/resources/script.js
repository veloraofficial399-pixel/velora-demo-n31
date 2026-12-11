(function(){
  "use strict";
  var state={data:null,lastFocus:null};
  var byId=function(id){return document.getElementById(id)};
  var text=function(id,value){var node=byId(id);if(node)node.textContent=value==null?"":String(value)};
  var asset=function(name){return state.data&&state.data.assets?state.data.assets[name]||"":""};
  var copy=function(name){return state.data&&state.data.copy?state.data.copy[name]||"":""};

  function syncMeta(data){
    document.title=data.seo.title;
    var values={"description":data.seo.description,"theme-color":data.seo.themeColor,"twitter:title":data.seo.title,"twitter:description":data.seo.description,"twitter:image":data.seo.previewImage,"twitter:image:alt":data.seo.previewImageAlt};
    Object.keys(values).forEach(function(key){var node=document.querySelector('meta[name="'+key+'"]');if(node)node.setAttribute("content",values[key]||"")});
    var properties={"og:title":data.seo.title,"og:description":data.seo.description,"og:site_name":data.seo.siteName,"og:url":data.seo.canonicalUrl,"og:image":data.seo.previewImage,"og:image:secure_url":data.seo.previewImage,"og:image:width":data.seo.previewImageWidth,"og:image:height":data.seo.previewImageHeight,"og:image:alt":data.seo.previewImageAlt};
    Object.keys(properties).forEach(function(key){var node=document.querySelector('meta[property="'+key+'"]');if(node)node.setAttribute("content",properties[key]||"")});
    var canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=data.seo.canonicalUrl;
  }

  function bindCopy(data){
    text("openLabel",data.copy.openInvitation);text("weddingDay",data.copy.weddingDay);text("heroDate",data.event.dateDisplay);text("partnerOne",data.couple.partnerOne);text("connector",data.couple.connector);text("partnerTwo",data.couple.partnerTwo);
    text("letterTitle",data.copy.dearFriends);text("letterOne",data.copy.letterOne);text("letterTwo",data.copy.letterTwo);text("countdownTitle",data.copy.countdownTitle);text("scheduleTitle",data.copy.scheduleTitle);
    text("locationTitle",data.copy.locationTitle);text("venueName",data.event.venue);text("venueAddress",data.copy.addressPrefix+" "+data.event.address);text("dressTitle",data.copy.dressCodeTitle);text("dressIntro",data.copy.dressIntro);
    text("gentlemenLabel",data.copy.gentlemen);text("gentlemenText",data.copy.gentlemenText);text("ladiesLabel",data.copy.ladies);text("ladiesText",data.copy.ladiesText);text("detailsTitle",data.copy.detailsTitle);text("contactCopy",data.copy.contactCopy);
    text("organizerName",data.copy.organizerName);text("organizerPhone",data.copy.organizerPhone);text("giftCopy",data.copy.giftCopy);text("rsvpIntro",data.copy.rsvpIntro);text("rsvpTitle",data.copy.rsvpTitle);text("rsvpButton",data.copy.rsvpButton);
    text("signoff",data.copy.signoff);text("closingNames",data.copy.closingNames);text("footerPrefix",data.brand.footerPrefix);text("footerBrand",data.brand.name);
    byId("footerBrand").href=data.brand.url;byId("organizerPhone").href="tel:"+String(data.copy.organizerPhone).replace(/[^+\d]/g,"");
    byId("openInvitation").setAttribute("aria-label",data.copy.introAriaLabel);byId("intro").setAttribute("aria-label",data.copy.introAriaLabel);
  }

  function bindAssets(data){
    byId("heroVideo").src=data.assets.introVideo;byId("music").src=data.assets.music;
    byId("sealImage").src=data.assets.waxSeal;byId("sealImage").alt=data.assetAlt.seal;byId("venueImage").src=data.assets.venueImage;byId("venueImage").alt=data.assetAlt.venue;
    byId("dressPhotoOne").src=data.assets.dressPhotoOne;byId("dressPhotoOne").alt=data.assetAlt.dressPhotoOne;byId("dressPhotoTwo").src=data.assets.dressPhotoTwo;byId("dressPhotoTwo").alt=data.assetAlt.dressPhotoTwo;byId("footerPhoto").src=data.assets.footerPhoto;byId("footerPhoto").alt=data.assetAlt.footerPhoto;byId("footerLogo").src=data.assets.brandLogo;byId("footerLogo").alt=data.assetAlt.brandLogo;
    Array.prototype.forEach.call(document.querySelectorAll("[data-asset]"),function(node){node.src=data.assets[node.getAttribute("data-asset")]||""});
    byId("heroVideo").play().catch(function(){});
  }

  function renderTimeline(data){
    var host=byId("eventTimeline");host.textContent="";
    data.events.forEach(function(item,index){var row=document.createElement("article");row.className="timeline-item";var time=document.createElement("span");time.className="timeline-time";time.textContent=item.time;var dot=document.createElement("span");dot.className="timeline-dot";if(index===0){var img=document.createElement("img");img.src=data.assets.timelineFlower;img.alt="";dot.appendChild(img)}var name=document.createElement("span");name.className="timeline-name";name.textContent=item.name;row.append(time,dot,name);host.appendChild(row)});
  }

  function updateCountdown(){
    var target=new Date(state.data.event.countdownDate).getTime();var distance=Math.max(0,target-Date.now());var units=[[Math.floor(distance/86400000),state.data.copy.countdownDays],[Math.floor(distance/3600000)%24,state.data.copy.countdownHours],[Math.floor(distance/60000)%60,state.data.copy.countdownMinutes],[Math.floor(distance/1000)%60,state.data.copy.countdownSeconds]];var host=byId("countdown");host.textContent="";
    units.forEach(function(unit,index){var wrap=document.createElement("span");wrap.className="countdown-unit";var value=document.createElement("span");value.className="countdown-value";value.textContent=String(unit[0]).padStart(2,"0");var label=document.createElement("span");label.className="countdown-label";label.textContent=unit[1];wrap.append(value,label);host.appendChild(wrap);if(index<units.length-1){var colon=document.createElement("span");colon.className="countdown-separator";colon.textContent=":";host.appendChild(colon)}});
  }

  function setMusicState(playing){var button=byId("musicToggle");button.setAttribute("aria-pressed",playing?"true":"false");button.setAttribute("aria-label",playing?copy("pauseMusic"):copy("playMusic"));button.querySelector("span").textContent=playing?copy("pauseSymbol"):copy("playSymbol")}
  function toggleMusic(){var audio=byId("music");if(audio.paused){audio.play().then(function(){setMusicState(true)}).catch(function(){setMusicState(false)})}else{audio.pause();setMusicState(false)}}

  function openInvitation(){
    var intro=byId("intro");byId("openInvitation").disabled=true;
    var done=function(){intro.classList.add("is-open");intro.setAttribute("aria-hidden","true");intro.inert=true;document.body.style.overflow=""};
    intro.classList.add("is-opening");toggleMusic();byId("heroVideo").play().catch(function(){});
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){revealHero();done();return}
    // The fountain is a looping background, not an opening movie. Animate the
    // four paper layers independently; never wait for media/network completion.
    window.setTimeout(revealHero,2500);window.setTimeout(done,4500);
  }

  function revealHero(){document.body.classList.add("invitation-open");document.querySelectorAll("#heroFlowers .flower").forEach(function(node){node.classList.add("is-visible")})}

  function renderFlowers(){
    var root="resources/";
    var groups={heroFlowers:[
      ["resources/flower-red-small.webp",-256,626,136,2.3],["resources/flower-white.webp",-53,570,180,2.6],
      ["resources/flower-red-tiny.webp",-143,597,100,1.3],["resources/flower-red-medium.webp",-186,644,137,2.7],
      ["resources/flower-red.webp",-105,628,149,2.3],["resources/flower-red-wide.webp",32,632,180,1.3],
      ["resources/flower-red-large.webp",60,490,259,2.3]
    ],detailFlowers:[
      ["resources/8cbe0fb463c812db.webp",-97,470,83,1.3],["resources/39468636688dca34.webp",-307,432,203,2.3],
      ["resources/7bc658197e9beef9.webp",24,574,50,1.3],["resources/0d4ad65e07eb20a2.webp",29,471,42,1.3],
      ["resources/73bd97f79d47ceab.webp",-176,466,83,2.6],["resources/cef0d2b0555ff390.webp",14,469,164,2.6],
      ["resources/f257b02728081f16.webp",-48,490,129,1.3],["resources/5def4f2e8ff1bb33.webp",-176,499,118,1.3],
      ["resources/c663c72a2d202e92.webp",-105,517,118,2.6],["resources/145fcb3bf6adc852.webp",93,524,130,2.6],
      ["resources/337a5752e314b192.webp",120,448,55,1.3],["resources/fae661028a9f535b.webp",120,430,181,2.3]
    ]};
    Object.keys(groups).forEach(function(id){var host=byId(id);if(!host)return;groups[id].forEach(function(item){var img=document.createElement("img");img.src=item[0];img.alt="";img.className="flower motion-reveal";img.style.left="calc(50% + "+item[1]+"px)";img.style.top=item[2]+"px";img.style.width=item[3]+"px";img.style.setProperty("--duration",item[4]+"s");host.appendChild(img)})});
  }

  function setupReveal(){
    var selectors=".letter p,#venueName,#venueAddress,.dress-intro,.dress-copy,.dress-palette i,.details p,#rsvpIntro,#closingNames";
    document.querySelectorAll(selectors).forEach(function(node){node.classList.add("motion-reveal")});
    document.querySelector(".dress-copy-one").classList.add("motion-left");document.querySelector(".dress-copy-two").classList.add("motion-right");
    var nodes=document.querySelectorAll(".motion-reveal:not(#heroFlowers .flower),.frame");
    var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(!("IntersectionObserver" in window)||reduced){nodes.forEach(function(node){node.classList.add("is-visible")});return}
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(!entry.isIntersecting)return;var node=entry.target;node.classList.add("is-visible");if(node.classList.contains("frame")){
      var side=node.classList.contains("frame-one")?1:-1;
      var swing=node.animate([{transform:"translateX(0) rotate(0deg)"},{transform:"translateX("+21*side+"px) rotate("+-13*side+"deg)"},{transform:"translateX("+3*side+"px) rotate("+-1*side+"deg)"},{transform:"translateX("+17*side+"px) rotate("+-9*side+"deg)"},{transform:"translateX("+6*side+"px) rotate("+-3*side+"deg)"},{transform:"translateX("+11*side+"px) rotate("+-6*side+"deg)"}],{duration:1550,delay:300,easing:"ease-in-out",fill:"forwards"});
      swing.onfinish=function(){node.style.transformOrigin="50% 0";node.animate([{transform:"translateX("+11*side+"px) rotate("+-6*side+"deg)"},{transform:"translateX("+11*side+"px) rotate("+6*side+"deg)"},{transform:"translateX("+11*side+"px) rotate("+-6*side+"deg)"}],{duration:4400,iterations:Infinity,easing:"ease-in-out"})};
    }observer.unobserve(node)})},{threshold:0});nodes.forEach(function(node){observer.observe(node)});
    var marker=document.createElement("img");marker.className="timeline-flower";marker.src=asset("timelineFlower");marker.alt="";byId("eventTimeline").appendChild(marker);
    var scheduled=false;
    function updateMarker(){scheduled=false;var y=byId("eventTimeline").getBoundingClientRect().top;var progress=Math.max(0,Math.min(300,innerHeight*.5-y));var segment=Math.min(2,Math.floor(progress/100));var stops=[0,80,169,247];var offset=stops[segment]+(stops[segment+1]-stops[segment])*(progress-segment*100)/100;marker.style.transform="translateY("+offset+"px)"}
    window.addEventListener("scroll",function(){if(!scheduled){scheduled=true;requestAnimationFrame(updateMarker)}},{passive:true});window.addEventListener("resize",updateMarker);updateMarker();
  }

  function formField(field){
    var label=document.createElement("label");label.className="field";var title=document.createElement("span");title.textContent=field.label;var input=field.type==="textarea"?document.createElement("textarea"):document.createElement("input");if(field.type!=="textarea")input.type=field.type||"text";input.name=field.key;input.placeholder=field.placeholder||"";input.required=field.required!==false;if(field.min!=null)input.min=String(field.min);label.append(title,input);return label;
  }
  function buildRsvp(data){
    var form=byId("rsvpForm");form.textContent="";data.rsvpForm.fields.forEach(function(field){form.appendChild(formField(field))});var error=document.createElement("p");error.className="form-error";error.setAttribute("role","alert");error.id="formError";var submit=document.createElement("button");submit.type="submit";submit.className="submit-button";submit.textContent=data.rsvpForm.submit;form.append(error,submit);text("modalTitle",data.rsvpForm.title);text("modalSubtitle",data.rsvpForm.subtitle);byId("modalSubtitle").hidden=!data.rsvpForm.subtitle;text("modalClose",data.rsvpForm.closeSymbol);byId("modalClose").setAttribute("aria-label",data.rsvpForm.close);text("successTitle",data.rsvpForm.successTitle);text("successMessage",data.rsvpForm.successMessage);text("successDone",data.rsvpForm.done);
    form.addEventListener("submit",function(event){event.preventDefault();if(!form.reportValidity())return;var fields={};new FormData(form).forEach(function(value,key){fields[key]=value});submit.disabled=true;submit.textContent=data.rsvpForm.sending;error.textContent="";Promise.resolve().then(function(){var v=function(k){return String(fields[k]||"").trim()};var msg="RSVP \u2014 "+data.couple.shortNames+"'s wedding (Saturday, 20 November 2027)\nName: "+v("guestName")+"\nAttending: Yes"+"\nGuests: "+(v("familyGuestCount")||"1")+(v("mobileNumber")?"\nPhone: "+v("mobileNumber"):"")+(v("message")?"\nNote: "+v("message"):"");window.open("https://wa.me/917025423395?text="+encodeURIComponent(msg),"_blank");return{ok:true}}).then(function(){byId("formView").hidden=true;byId("successView").hidden=false;byId("successDone").focus()}).catch(function(reason){error.textContent=reason&&reason.message?reason.message:data.rsvpForm.errorMessage}).finally(function(){submit.disabled=false;submit.textContent=data.rsvpForm.submit})});
  }
  function openModal(){state.lastFocus=document.activeElement;byId("rsvpModal").hidden=false;document.body.style.overflow="hidden";byId("modalClose").focus()}
  function closeModal(){byId("rsvpModal").hidden=true;byId("formView").hidden=false;byId("successView").hidden=true;document.body.style.overflow="";if(state.lastFocus&&state.lastFocus.focus)state.lastFocus.focus()}

  function init(data){
    state.data=data;syncMeta(data);if(data.active===false){text("inactiveView",data.copy.inactiveMessage);byId("inactiveView").hidden=false;return}
    bindCopy(data);bindAssets(data);renderTimeline(data);renderFlowers();buildRsvp(data);updateCountdown();window.setInterval(updateCountdown,1000);setMusicState(false);setupReveal();
    var desktop=matchMedia("(min-width:981px)");
    function syncViewport(){byId("intro").inert=desktop.matches||byId("intro").classList.contains("is-open");if(desktop.matches)window.setTimeout(revealHero,3000)}
    syncViewport();desktop.addEventListener("change",syncViewport);
    byId("openInvitation").addEventListener("click",openInvitation);byId("musicToggle").addEventListener("click",toggleMusic);byId("rsvpButton").addEventListener("click",openModal);byId("modalClose").addEventListener("click",closeModal);byId("successDone").addEventListener("click",closeModal);byId("rsvpModal").addEventListener("click",function(event){if(event.target===byId("rsvpModal"))closeModal()});document.addEventListener("keydown",function(event){if(event.key==="Escape"&&!byId("rsvpModal").hidden)closeModal()});byId("site").setAttribute("aria-busy","false");
  }

  Promise.resolve(window.WEDDING_DATA).then(init).catch(function(){document.documentElement.classList.add("data-error")});
})();
