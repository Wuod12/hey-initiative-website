// Unified public intake for HEY!'s two forms. Service-role credentials stay server-side.
exports.handler = async (event) => {
 const headers={"Content-Type":"application/json","Access-Control-Allow-Origin":process.env.SITE_ORIGIN||"https://hey-initiative-ke.netlify.app","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"POST, OPTIONS"};
 if(event.httpMethod==="OPTIONS")return{statusCode:204,headers,body:""};
 if(event.httpMethod!=="POST")return{statusCode:405,headers,body:JSON.stringify({error:"Method not allowed"})};
 const reply=(statusCode,payload)=>({statusCode,headers,body:JSON.stringify(payload)});
 const clean=(v,max=5000)=>typeof v==="string"?v.trim().slice(0,max):"";
 try{
  const b=JSON.parse(event.body||"{}");
  if(b.website)return reply(200,{ok:true});
  if(!["connect","community"].includes(b.submission_type))return reply(400,{error:"Choose a valid submission type."});
  const category=clean(b.category,80);
  if(!category)return reply(400,{error:"Please choose what you are submitting."});
  const connect=b.submission_type==="connect";
  if(connect&&(!clean(b.full_name,160)||!/^\S+@\S+\.\S+$/.test(clean(b.email,254))))return reply(400,{error:"Please enter your name and a valid email address."});
  if(!b.consent)return reply(400,{error:"Please confirm the consent notice before submitting."});
  if(!connect&&!clean(b.details,5000))return reply(400,{error:"Please add your message, story or photo details."});
  const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)return reply(503,{error:"The submission service is not configured yet. Please try again later."});
  const base=url.replace(/\/$/,"");
  let attachment_path=null,attachment_name=null;
  if(b.file&&b.file.data){
   const mime=clean(b.file.type,80);
   if(!["image/jpeg","image/png","image/webp"].includes(mime))return reply(400,{error:"Please upload a JPG, PNG or WEBP image."});
   const raw=b.file.data.replace(/^data:[^,]+,?/,"");
   const bytes=Buffer.from(raw,"base64");
   if(!bytes.length||bytes.length>10*1024*1024)return reply(400,{error:"Please choose an image smaller than 10 MB."});
   const ext=mime==="image/jpeg"?"jpg":mime.split("/")[1];
   attachment_path="incoming/"+Date.now()+"-"+require("crypto").randomUUID()+"."+ext;
   const up=await fetch(base+"/storage/v1/object/hey-community-submissions/"+attachment_path,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":mime,"x-upsert":"false"},body:bytes});
   if(!up.ok){console.error("HEY upload error",up.status,await up.text());return reply(502,{error:"We couldn't upload that image. Please try again."});}
   attachment_name=clean(b.file.name,180)||("community-image."+ext);
  }
  const record={submission_type:b.submission_type,category,full_name:clean(b.full_name,160)||null,email:clean(b.email,254).toLowerCase()||null,phone:clean(b.phone,40)||null,location:clean(b.location,160)||null,details:clean(b.details,5000)||null,display_preference:clean(b.display_preference,60)||null,publication_permission:b.publication_permission===true,consent:true,attachment_path,attachment_name,status:"Pending"};
  const saved=await fetch(base+"/rest/v1/community_submissions",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(record)});
  if(!saved.ok){console.error("HEY submission insert error",saved.status,await saved.text());return reply(502,{error:"We couldn't save your submission. Please try again."});}
  return reply(200,{ok:true});
 }catch(e){console.error("HEY intake error",e);return reply(400,{error:"Please check your submission and try again."});}
};
