let plans = [];

async function fetchPlans() {
  try {
    const res = await fetch("http://localhost:5002/plans");
    const data = await res.json();
    plans = data.filter(p => p.available > 0);

    const planSelect = document.getElementById("plan");
    if (planSelect) {
      planSelect.innerHTML = '<option value="">Select a plan</option>';
      plans.forEach(plan => {
        const opt = document.createElement("option");
        opt.value = plan.name;
        opt.text = plan.name;
        planSelect.appendChild(opt);
      });
    }

    const plansDiv = document.getElementById("plans");
    if (plansDiv) {
      plansDiv.innerHTML = "<h3>Available Plans:</h3>" +
        plans.map(plan =>
          `<p><strong>${plan.name}</strong>: ${plan.validity} days - ₱${plan.amount} - Available: ${plan.available}</p>`
        ).join("");
    }

  } catch (err) {
    console.error("Failed to fetch plans", err);
  }
}

function updatePrice() {
  const selected = document.getElementById("plan").value;
  const plan = plans.find(p => p.name === selected);
  document.getElementById("price").value = plan ? plan.amount : '';
}

async function registerMember() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const plan = document.getElementById("plan").value;
  const price = document.getElementById("price").value;

  if (!name || !email || !phone || !plan || !price) {
    return alert("Please fill out all fields.");
  }

  try {
    await fetch("http://localhost:5002/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name, email, phone, plan, price,
        join_date: new Date().toISOString().slice(0, 10)
      })
    });
    alert("Member registered successfully!");
    fetchPlans();
    fetchDashboard();
  } catch (err) {
    console.error("Registration failed", err);
    alert("Failed to register member.");
  }
}

async function createPlan() {
  const name = document.getElementById("plan_name").value;
  const validity = parseInt(document.getElementById("plan_validity").value);
  const amount = parseFloat(document.getElementById("plan_amount").value);
  const available = parseInt(document.getElementById("plan_available").value);

  if (!name || !validity || !amount || !available) {
    return alert("All plan fields are required.");
  }

  try {
    const res = await fetch("http://localhost:5002/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, validity, amount, available })
    });

    if (res.ok) {
      alert("Plan added successfully!");
      fetchPlans();
    } else {
      alert("Failed to add plan.");
    }
  } catch (err) {
    console.error("Add plan failed", err);
    alert("Failed to create plan.");
  }
}

async function getRecommendation() {
  const name = document.getElementById("rec_name").value.trim();
  const goal = document.getElementById("goal").value;

  if (!name || !goal) {
    return alert("Please enter your name and goal.");
  }

  try {
    const res = await fetch("http://localhost:5003/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, goal })
    });

    const result = await res.json();
    document.getElementById("rec_result").innerText = "Coach says: " + result.recommendation;
    fetchDashboard();
  } catch (err) {
    console.error("Recommendation failed", err);
    alert("Failed to get recommendation.");
  }
}

async function fetchDashboard() {
  try {
    const memberRes = await fetch("http://localhost:5002/members");
    const members = await memberRes.json();

    const memberTable = members.map(m =>
      `<tr><td>${m.name}</td><td>${m.email}</td><td>${m.phone}</td><td>${m.plan}</td><td>₱${m.price}</td><td>${m.join_date}</td></tr>`
    ).join("");

    const memberDiv = document.getElementById("dashboard_members");
    if (memberDiv) {
      memberDiv.innerHTML = `
        <h3>Registered Members</h3>
        <table border="1">
          <tr><th>Name</th><th>Email</th><th>Phone</th><th>Plan</th><th>Price</th><th>Join Date</th></tr>
          ${memberTable}
        </table>
      `;
    }

    const recRes = await fetch("http://localhost:5003/recommendations");
    const recommendations = await recRes.json();

    const recTable = recommendations.map(r =>
      `<tr><td>${r.name}</td><td>${r.goal}</td><td>${r.recommendation}</td></tr>`
    ).join("");

    const recDiv = document.getElementById("dashboard_recommendations");
    if (recDiv) {
      recDiv.innerHTML = `
        <h3>Fitness Recommendations</h3>
        <table border="1">
          <tr><th>Name</th><th>Goal</th><th>Recommendation</th></tr>
          ${recTable}
        </table>
      `;
    }

  } catch (err) {
    console.error("Dashboard fetch error:", err);
  }
}

function loginWithGoogle() {
  window.location.href = "http://localhost:5001/auth/google";
}

window.onload = () => {
  if (document.getElementById("plan")) fetchPlans();
  if (document.getElementById("dashboard_members")) fetchDashboard();
};
