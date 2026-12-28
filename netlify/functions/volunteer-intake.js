// Public application intake. Keep the Supabase service-role key in Netlify environment variables only.
exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": process.env.SITE_ORIGIN || "https://hey-initiative-ke.netlify.app",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers, body: "" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };

  try {
    const body = JSON.parse(event.body || "{}");
    if (body.website) return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) }; // honeypot
    const required = ["full_name", "email", "county_town", "availability"];
    if (required.some((key) => typeof body[key] !== "string" || !body[key].trim())) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Please complete the required fields." }) };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Please enter a valid email address." }) };
    }
    if (!Array.isArray(body.preferred_roles) || body.preferred_roles.length < 1) {\n      return { statusCode: 400, headers, body: JSON.stringify({ error: "Please select at least one volunteer role." }) };\n    }\n    if (body.confirmed_18_plus !== true || body.privacy_consent !== true || body.safeguarding_acknowledged !== true) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Please confirm the required eligibility and acknowledgements." }) };
    }
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return { statusCode: 503, headers, body: JSON.stringify({ error: "Application service is not configured yet. Please try again later." }) };

    const clean = (v, max = 4000) => typeof v === "string" ? v.trim().slice(0, max) : "";
    const roles = Array.isArray(body.preferred_roles) ? body.preferred_roles.filter((x) => typeof x === "string").slice(0, 8) : [];
    const record = {
      full_name: clean(body.full_name, 160),
      email: clean(body.email, 254).toLowerCase(),
      phone: clean(body.phone, 40) || null,
      county_town: clean(body.county_town, 160) || null,
      preferred_roles: roles,
      availability: clean(body.availability, 500) || null,
      skills: clean(body.skills, 2000) || null,
      motivation: clean(body.motivation, 4000) || null,
      confirmed_18_plus: true,
      privacy_consent: true,
      safeguarding_acknowledged: true,
      status: "Pending",
      onboarding_status: "Not started"
    };
    const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/volunteer_applications`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(record)
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Supabase intake error", response.status, detail);
      return { statusCode: 502, headers, body: JSON.stringify({ error: "We could not submit your application. Please try again later." }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  } catch (error) {
    console.error("Volunteer intake error", error);
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Please check your application and try again." }) };
  }
};
