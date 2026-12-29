// Fast, single-endpoint submissions for HEY!'s two public forms.
(()=>{document.querySelectorAll("form[data-hey-submission]").forEach(form=>{
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(!form.reportValidity()||form.dataset.busy==="1")return;
  const button=form.querySelector('[type="submit"]'),status=form.querySelector('[role="status"]')||document.createElement("p");
  if(!status.isConnected){status.setAttribute("role","status");status.setAttribute("aria-live","polite");form.append(status);}
  const label=button?.textContent;form.dataset.busy="1";if(button){button.disabled=true;button.textContent="Sending…";}status.textContent="Sending securely…";
  try{
   const fd=new FormData(form),get=(...keys)=>{for(const k of keys){const v=fd.get(k);if(v!==null&&v!=="")return String(v);}return "";};
   const category=get("category")||form.dataset.heySubmission;
   const payload={submission_type:form.dataset.submissionType||"connect",category,full_name:get("full_name","name","Your name","Name or pseudonym"),email:get("email","Email address"),phone:get("phone"),location:get("location","county_town"),details:(get("story_title")?("Title: "+get("story_title")+"\n\n"):"")+get("details","message","Story","caption"),display_preference:get("display_preference","Preferred display"),publication_permission:fd.has("publication_permission")||fd.has("Permission to publish"),consent:fd.has("consent")||fd.has("Consent to review")||fd.has("permission_confirmed"),website:get("website","_honey")};
   const file=fd.get("photo")||fd.get("image");if(file instanceof File&&file.size){if(file.size>4*1024*1024)throw Error("Please choose an image smaller than 10 MB.");payload.file={name:file.name,type:file.type,data:await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error("Could not read the selected image."));r.readAsDataURL(file);})};if(!payload.details)payload.details="Photo submission";}
   const res=await fetch("/.netlify/functions/community-intake",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const result=await res.json().catch(()=>({}));if(!res.ok||!result.ok)throw Error(result.error||"Submission failed. Please try again.");
   form.reset();status.textContent="Thank you! Your submission has been received for review. It will not be published unless approved.";status.className="form-status success";
  }catch(err){status.textContent=err.message||"Connection issue. Please try again.";status.className="form-status error";}
  finally{form.dataset.busy="0";if(button){button.disabled=false;button.textContent=label;}}
 });
});})();
