import React, { useEffect, useState } from "react";
import "./GrihaVriddhi.css";

const GrihaVriddhi = () => {
  useEffect(() => {
    // Initialize AOS animation
    import("aos/dist/aos.css");
    import("aos").then(AOS => AOS.init());
  }, []);

  useEffect(() => {
    // Navbar highlight logic
    const navLinks = document.querySelectorAll(".nav-links a");
    const onScroll = () => {
      let fromTop = window.scrollY + 80;
      navLinks.forEach(link => {
        const section = document.querySelector(link.getAttribute("href"));
        if (
          section &&
          section.offsetTop <= fromTop &&
          section.offsetTop + section.offsetHeight > fromTop
        ) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [authView, setAuthView] = useState(null); // 'login' | 'register' | null
  const [userDB, setUserDB] = useState(() => {
    try {
      const saved = localStorage.getItem("gv_users");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("gv_currentUser")) || null;
    } catch {
      return null;
    }
  });

  const [showMain, setShowMain] = useState(!!currentUser);

  useEffect(() => {
    setShowMain(!!currentUser);
  }, [currentUser]);

  // Small toast/notification system
  const [toast, setToast] = useState({ msg: "", type: "", visible: false });
  const showToast = (msg, type = "success", ms = 3000) => {
    setToast({ msg, type, visible: true });
    setTimeout(() => setToast({ msg: "", type: "", visible: false }), ms);
  };

  useEffect(() => {
    localStorage.setItem("gv_users", JSON.stringify(userDB));
  }, [userDB]);

  useEffect(() => {
    localStorage.setItem("gv_currentUser", JSON.stringify(currentUser));
  }, [currentUser]);

  const register = (name, email, phone, password) => {
    if (userDB.find(u => u.email === email)) {
      alert("User with this email already exists.");
      return false;
    }
    const user = { id: Date.now(), name, email, phone, password };
    setUserDB(prev => [...prev, user]);
    setCurrentUser({ id: user.id, name: user.name, email: user.email });
    setAuthView(null);
    setShowMain(true);
    showToast(`Welcome, ${user.name}`);
    setTimeout(() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' }), 120);
    return true;
  };

  const login = (email, password) => {
    const user = userDB.find(u => u.email === email && u.password === password);
    if (!user) {
      alert("Invalid credentials");
      return false;
    }
    setCurrentUser({ id: user.id, name: user.name, email: user.email });
    setAuthView(null);
    setShowMain(true);
    showToast(`Welcome back, ${user.name}`);
    setTimeout(() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' }), 120);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const [demoMode, setDemoMode] = useState("2BHK");
  const demoModes = [
    { id: "2BHK", title: "2BHK Compact", desc: "Efficient layout for small families." },
    { id: "3BHK", title: "3BHK Family", desc: "Balanced living and privacy." },
    { id: "Villa", title: "Villa", desc: "Spacious luxury living with garden." },
  ];
  // Admin / Recommendations / Listings state (persisted)
  const [recommendations, setRecommendations] = useState(() => {
    try {
      const saved = localStorage.getItem("gv_recommendations");
      return saved
        ? JSON.parse(saved)
        : [
            { id: 1, title: "Paint Refresh", desc: "Repaint walls with neutral tones to increase appeal.", tags: ["cosmetic"], impact: "low" },
            { id: 2, title: "Modular Kitchen Retrofit", desc: "Install modular kitchen units for better resale value.", tags: ["kitchen", "upgrade"], impact: "medium" },
          ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("gv_recommendations", JSON.stringify(recommendations));
  }, [recommendations]);

  const [listings, setListings] = useState(() => {
    try {
      const saved = localStorage.getItem("gv_listings");
      return saved
        ? JSON.parse(saved)
        : [
            { id: 1, title: "Sunrise Villa", type: "Villa", price: 12500000, contact: "+91 91234 56789", email: "sales@demo.com" },
            { id: 2, title: "Lotus Apartments - 3BHK", type: "3BHK", price: 4800000, contact: "+91 99876 54321", email: "lotus@demo.com" },
            { id: 3, title: "Pebble Court - 2BHK", type: "2BHK", price: 2250000, contact: "+91 90123 45678", email: "pebble@demo.com" },
          ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("gv_listings", JSON.stringify(listings));
  }, [listings]);

  // Admin access flag
  const [isAdminView, setIsAdminView] = useState(false);

  const grantAdminAccess = (pwd) => {
    if (pwd === "admin123") {
      setCurrentUser({ id: 'admin', name: 'Administrator', isAdmin: true });
      setIsAdminView(true);
      setAuthView(null);
      return true;
    }
    alert("Wrong admin password");
    return false;
  };

  const addRecommendation = (title, desc, tags = [], impact = 'low') => {
    const rec = { id: Date.now(), title, desc, tags: tags.map(t => t.trim().toLowerCase()), impact };
    setRecommendations(prev => [rec, ...prev]);
  };

  const editRecommendation = (id, updates) => {
    setRecommendations(prev => prev.map(r => (r.id === id ? { ...r, ...updates } : r)));
  };

  const deleteRecommendation = (id) => {
    if (!confirm('Delete this recommendation?')) return;
    setRecommendations(prev => prev.filter(r => r.id !== id));
  };

  const addListing = (listing) => {
    setListings(prev => [{ id: Date.now(), ...listing }, ...prev]);
  };

  const deleteListing = (id) => {
    if (!confirm('Delete this listing?')) return;
    setListings(prev => prev.filter(l => l.id !== id));
  };

  const calculateCost = () => {
    const area = document.getElementById("area").value;
    const rate = document.getElementById("rate").value;
    const result = document.getElementById("result");
    if (!area || !rate) {
      result.textContent = "Please enter both values!";
      return;
    }
    const cost = area * rate;
    result.textContent = `Estimated Cost: ₹${cost.toLocaleString("en-IN")}`;
    result.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // Quiz logic
    const steps = document.querySelectorAll(".quiz-step");
    let current = 0;

    document.querySelectorAll(".quiz-option").forEach(option => {
      option.addEventListener("click", () => {
        option.parentElement
          .querySelectorAll(".quiz-option")
          .forEach(opt => opt.classList.remove("selected"));
        option.classList.add("selected");
      });
    });

    document.querySelectorAll(".next-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const currentStep = steps[current];
        if (!currentStep.querySelector(".quiz-option.selected")) {
          alert("Please select an option before continuing!");
          return;
        }
        steps[current].classList.remove("active");
        steps[++current].classList.add("active");
      });
    });

    const finishBtn = document.getElementById("finish-btn");
    if (finishBtn) {
      finishBtn.addEventListener("click", () => {
        const lastStep = steps[current];
        if (!lastStep.querySelector(".quiz-option.selected")) {
          alert("Please select an option before finishing!");
          return;
        }
        steps[current].classList.remove("active");
        document.getElementById("quiz-result").innerHTML =
          "<p><b>Result:</b> Based on your choices, we recommend exploring our custom design packages! 🎯</p>";
      });
    }
  }, []);

  // If no user is signed in, force an auth landing page first
  if (!currentUser) {
    return (
      <div className="auth-fullscreen" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="auth-card" style={{ maxWidth: 420, width: '100%', padding: 20 }}>
          <h2>Welcome to GrihaVriddhi</h2>
          <p>Please login or register to continue.</p>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button className="btn" onClick={() => setAuthView('login')}>Login</button>
            <button className="btn" onClick={() => setAuthView('register')}>Register</button>
            <button className="btn" onClick={() => {
              const pwd = prompt('Enter admin password');
              if (pwd !== null) grantAdminAccess(pwd);
            }}>Admin</button>
          </div>
          {authView === 'login' && (
            <form onSubmit={(e) => { e.preventDefault(); const em = e.target.elements.email.value; const pw = e.target.elements.password.value; login(em, pw); }}>
              <input name="email" type="email" placeholder="Email" required />
              <input name="password" type="password" placeholder="Password" required />
              <button className="btn" type="submit">Login</button>
            </form>
          )}
          {authView === 'register' && (
            <form onSubmit={(e) => { e.preventDefault(); const nm = e.target.elements.name.value; const em = e.target.elements.email.value; const ph = e.target.elements.phone.value; const pw = e.target.elements.password.value; register(nm, em, ph, pw); }}>
              <input name="name" type="text" placeholder="Full name" required />
              <input name="email" type="email" placeholder="Email" required />
              <input name="phone" type="tel" placeholder="Phone" />
              <input name="password" type="password" placeholder="Password" required />
              <button className="btn" type="submit">Create account</button>
            </form>
          )}
          <div style={{ marginTop: 12 }}>
            <small>Demo-only authentication stored in your browser.</small>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {toast.visible && (
        <div className={`gv-toast ${toast.type}`} style={{ position: 'fixed', right: 20, top: 20, zIndex: 2000 }}>
          {toast.msg}
        </div>
      )}
      <header>
        <nav>
          <div className="logo">🏠 GrihaVriddhi</div>
          <div className="nav-links">
            <a href="#home" className="active">Home</a>
            <a href="#features">Features</a>
            <a href="#quiz">Quiz</a>
            <a href="#calculator">Calculator</a>
            <a href="#ideas">Ideas</a>
            <a href="#demo-modes">Demo Modes</a>
            <a href="#available-houses">Houses</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="nav-actions">
            {currentUser ? (
              <div className="user-area">
                <span>Hi, {currentUser.name}</span>
                <button className="btn small" onClick={logout}>Logout</button>
              </div>
            ) : (
              <div>
                <button className="btn small" onClick={() => setAuthView('login')}>Login</button>
                <button className="btn small" onClick={() => setAuthView('register')}>Register</button>
              </div>
            )}
          </div>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <h1>🏡 Build Your Dream Home</h1>
          <p>Smart design, smarter budgets, and beautiful Indian homes tailored for the middle class.</p>
          <button
            className="btn"
            onClick={() =>
              document.getElementById("problem-statement").scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore Solution →
          </button>
        </div>
      </section>

      <section id="problem-statement" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' }}>
        <h2>The Challenge: Enhancing Indian Homes</h2>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'left' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
            <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 6px 20px rgba(30,86,49,0.1)', borderLeft: '4px solid #2d7a5f' }}>
              <h3 style={{ color: '#1e5631', marginBottom: '1rem' }}>📊 The Problem</h3>
              <p style={{ color: '#4b5563', lineHeight: '1.8' }}>
                The Indian middle-class household faces challenges in making residential properties more attractive and valuable. Homeowners often lack actionable enhancement ideas, cost estimates, and professional guidance to improve their homes effectively.
              </p>
            </div>
            <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 6px 20px rgba(30,86,49,0.1)', borderLeft: '4px solid #a7f3d0' }}>
              <h3 style={{ color: '#1e5631', marginBottom: '1rem' }}>🎯 Our Solution</h3>
              <p style={{ color: '#4b5563', lineHeight: '1.8' }}>
                GrihaVriddhi (Home Growth) provides curated property improvement recommendations, cost calculators, design inspirations, and personalized suggestions based on property size, type, and budget.
              </p>
            </div>
            <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 6px 20px rgba(30,86,49,0.1)', borderLeft: '4px solid #5eead4' }}>
              <h3 style={{ color: '#1e5631', marginBottom: '1rem' }}>💡 Key Benefits</h3>
              <ul style={{ color: '#4b5563', lineHeight: '1.8', paddingLeft: '1.5rem' }}>
                <li>✓ Expert recommendations</li>
                <li>✓ Smart cost estimation</li>
                <li>✓ Design inspiration</li>
                <li>✓ Personalized guidance</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="features">
        <h2 data-aos="fade-up">✨ Our Key Features</h2>
        <div className="features">
          <div className="feature-card" data-aos="fade-right">
            <i className="fa-solid fa-lightbulb"></i>
            <h3>Expert Recommendations</h3>
            <p>Get smart, actionable property improvement ideas tailored to your home type and budget.</p>
          </div>
          <div className="feature-card" data-aos="fade-up">
            <i className="fa-solid fa-calculator"></i>
            <h3>Smart Cost Calculator</h3>
            <p>Get precise cost estimations based on area and rates per sq. ft for your specific needs.</p>
          </div>
          <div className="feature-card" data-aos="fade-left">
            <i className="fa-solid fa-images"></i>
            <h3>Design Inspiration</h3>
            <p>Browse beautiful design inspirations, layouts, and enhancement ideas for various home types.</p>
          </div>
          <div className="feature-card" data-aos="fade-right">
            <i className="fa-solid fa-home"></i>
            <h3>Property Showcase</h3>
            <p>Explore available properties and listings with detailed pricing and contact information.</p>
          </div>
          <div className="feature-card" data-aos="fade-up">
            <i className="fa-solid fa-chart-pie"></i>
            <h3>Home Type Quiz</h3>
            <p>Find your ideal home type through our interactive quiz based on preferences and budget.</p>
          </div>
          <div className="feature-card" data-aos="fade-left">
            <i className="fa-solid fa-star"></i>
            <h3>Premium Guidance</h3>
            <p>Access expert advice for enhancing property value with modern upgrades and design.</p>
          </div>
        </div>
      </section>

      <section id="property-submission">
        <h2 data-aos="fade-up">🏠 Get Personalized Recommendations</h2>
        <div className="submission" data-aos="fade-up">
          <p style={{ marginBottom: '1.5rem', color: '#4b5563', fontWeight: '500' }}>Enter your property details to receive smart enhancement suggestions</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            const area = Number(e.target.elements.area.value || 0);
            const type = (e.target.elements.type.value || '').toLowerCase();
            const budget = Number(e.target.elements.budget.value || 0);
            const location = (e.target.elements.location.value || '').toLowerCase();

            // Scoring-based matching: give points for tag match, budget/impact alignment, and default suggestions
            const scored = recommendations.map(r => {
              let score = 0;
              // tag match
              if (r.tags && r.tags.includes(type)) score += 40;
              // location-insensitive: cosmetic suggestions for small budgets
              if (budget > 0 && r.impact === 'low' && budget < 5000000) score += 20;
              if (r.impact === 'medium') score += 10;
              if (r.impact === 'high') score += 5;
              // small boost for recommendations mentioning 'kitchen' when user area is large
              if (area > 1200 && r.tags && r.tags.includes('kitchen')) score += 10;
              return { rec: r, score };
            }).filter(x => x.score > 0).sort((a,b) => b.score - a.score);

            const out = document.getElementById('submission-result');
            if (!scored || scored.length === 0) {
              out.innerHTML = '<p style="color: #1e5631; fontWeight: 600;">📌 No tailored recommendations found. Here are some general suggestions:</p>' +
                recommendations.slice(0,3).map(m => `<div><b>✓ ${m.title}</b><p>${m.desc}</p></div>`).join('');
            } else {
              out.innerHTML = '<h4>🎯 Personalized Suggestions for You</h4>' + scored.slice(0,3).map(s => `<div><b>✓ ${s.rec.title}</b><p>${s.rec.desc}</p><small style="color: #888;">Impact: ${s.rec.impact}</small></div>`).join('');
            }
            out.scrollIntoView({ behavior: 'smooth' });
            showToast('Personalized suggestions ready! 🎉', 'success', 2500);
          }}>
            <input name="area" type="number" placeholder="Area (sq.ft)" min="100" />
            <select name="type">
              <option value="">Select Property Type</option>
              <option value="2bhk">2BHK</option>
              <option value="3bhk">3BHK</option>
              <option value="villa">Villa</option>
            </select>
            <input name="budget" type="number" placeholder="Budget (₹)" min="0" />
            <input name="location" placeholder="City / Locality" />
            <button className="btn" type="submit">🔍 Get Recommendations</button>
          </form>
          <div id="submission-result" style={{ marginTop: 12 }}></div>
        </div>
      </section>

      {/* Admin panel: visible to admin users */}
      {currentUser && currentUser.isAdmin && (
        <section id="admin-panel">
          <h2>Admin Panel</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <h3>Manage Recommendations</h3>
              <form onSubmit={(e) => { e.preventDefault(); addRecommendation(e.target.title.value, e.target.desc.value, (e.target.tags.value || '').split(','), e.target.impact.value); e.target.reset(); }}>
                <input name="title" placeholder="Title" required />
                <input name="desc" placeholder="Description" required />
                <input name="tags" placeholder="tags comma separated (e.g. kitchen,cosmetic)" />
                <select name="impact">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <button className="btn" type="submit">Add Recommendation</button>
              </form>
              <div>
                {recommendations.map(r => (
                  <div key={r.id} style={{ border: '1px solid #ddd', padding: 8, marginTop: 8 }}>
                    <b>{r.title}</b>
                    <p>{r.desc}</p>
                    <small>Tags: {r.tags.join(', ')}</small>
                    <div style={{ marginTop: 8 }}>
                      <button className="btn small" onClick={() => { const newDesc = prompt('Edit description', r.desc); if (newDesc !== null) editRecommendation(r.id, { desc: newDesc }); }}>Edit</button>
                      <button className="btn small" onClick={() => deleteRecommendation(r.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <h3>Manage Listings</h3>
              <form onSubmit={(e) => { e.preventDefault(); addListing({ title: e.target.title.value, type: e.target.type.value, price: Number(e.target.price.value || 0), contact: e.target.contact.value, email: e.target.email.value }); e.target.reset(); }}>
                <input name="title" placeholder="Listing title" required />
                <input name="type" placeholder="Type (2BHK/3BHK/Villa)" />
                <input name="price" placeholder="Price (₹)" />
                <input name="contact" placeholder="Contact" />
                <input name="email" placeholder="Email" />
                <button className="btn" type="submit">Add Listing</button>
              </form>
              <div>
                {listings.map(l => (
                  <div key={l.id} style={{ border: '1px solid #ddd', padding: 8, marginTop: 8 }}>
                    <b>{l.title}</b>
                    <p>Type: {l.type} • Price: ₹{Number(l.price).toLocaleString('en-IN')}</p>
                    <p>Contact: {l.contact} • {l.email}</p>
                    <div style={{ marginTop: 8 }}>
                      <button className="btn small" onClick={() => deleteListing(l.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section id="quiz">
        <h2 data-aos="fade-up">🏘️ Find Your Perfect Home Type</h2>
        <div className="quiz-container" data-aos="fade-up">
          <div className="quiz-step active">
            <h3>💭 What's your preferred space?</h3>
            <div className="quiz-option">🏠 Compact & Cozy</div>
            <div className="quiz-option">🏡 Spacious & Open</div>
            <div className="quiz-option">👑 Luxury Living</div>
            <button className="btn next-btn">Next</button>
          </div>
          <div className="quiz-step">
            <h3>💰 What's your budget range?</h3>
            <div className="quiz-option">💰 Below ₹20 Lakhs</div>
            <div className="quiz-option">💰💰 ₹20–50 Lakhs</div>
            <div className="quiz-option">💰💰💰 Above ₹50 Lakhs</div>
            <button className="btn next-btn">Next</button>
          </div>
          <div className="quiz-step">
            <h3>🎨 Preferred Design Style?</h3>
            <div className="quiz-option">🔷 Modern & Minimalist</div>
            <div className="quiz-option">🕌 Traditional & Timeless</div>
            <div className="quiz-option">✨ Contemporary Fusion</div>
            <button className="btn" id="finish-btn">Complete Quiz ✓</button>
          </div>
          <div id="quiz-result"></div>
        </div>
      </section>

      <section id="calculator">
        <h2 data-aos="fade-up">💹 Estimate Your Project Cost</h2>
        <div className="calculator" data-aos="fade-up">
          <p style={{ marginBottom: '1.5rem', color: '#4b5563', fontSize: '1rem' }}>Get an instant cost estimate for your project</p>
          <input type="number" id="area" placeholder="Enter area (in sq. ft)" min="1" />
          <input type="number" id="rate" placeholder="Enter rate (₹ per sq. ft)" min="1" />
          <button className="btn" onClick={calculateCost} style={{ marginTop: '0.5rem' }}>💻 Calculate Cost</button>
          <div className="result" id="result"></div>
        </div>
      </section>

      <section id="ideas">
        <h2 data-aos="fade-up">🖼️ Inspiration Gallery</h2>
        <p style={{ marginBottom: '2rem', color: '#4b5563', fontSize: '1rem' }}>Explore beautiful design inspirations from modern Indian homes</p>
        <div className="gallery" data-aos="fade-up">
          <div className="gallery-item"><img src="https://images.unsplash.com/photo-1600607687920-4e2a87b3132a" loading="lazy" /></div>
          <div className="gallery-item"><img src="https://images.unsplash.com/photo-1560185127-6ed189bf02f4" loading="lazy" /></div>
          <div className="gallery-item"><img src="https://images.unsplash.com/photo-1600585154608-1d1cb98c0e77" loading="lazy" /></div>
        </div>
      </section>

      {/* Auth modal (simple client-side demo) */}
      {authView && (
        <div className="auth-modal" style={{ padding: 20 }}>
          <div className="auth-card">
            <button className="btn small" onClick={() => setAuthView(null)}>Close</button>
            {authView === 'login' && (
              <form onSubmit={(e) => { e.preventDefault(); const em = e.target.elements.email.value; const pw = e.target.elements.password.value; login(em, pw); }}>
                <h3>Login</h3>
                <input name="email" type="email" placeholder="Email" required />
                <input name="password" type="password" placeholder="Password" required />
                <button className="btn" type="submit">Login</button>
                <p>Don't have an account? <span className="link" onClick={() => setAuthView('register')}>Register</span></p>
              </form>
            )}
            {authView === 'register' && (
              <form onSubmit={(e) => { e.preventDefault(); const nm = e.target.elements.name.value; const em = e.target.elements.email.value; const ph = e.target.elements.phone.value; const pw = e.target.elements.password.value; register(nm, em, ph, pw); }}>
                <h3>Register</h3>
                <input name="name" type="text" placeholder="Full name" required />
                <input name="email" type="email" placeholder="Email" required />
                <input name="phone" type="tel" placeholder="Phone" />
                <input name="password" type="password" placeholder="Password" required />
                <button className="btn" type="submit">Create account</button>
                <p>Already registered? <span className="link" onClick={() => setAuthView('login')}>Login</span></p>
              </form>
            )}
          </div>
        </div>
      )}

      <section id="demo-modes">
        <h2 data-aos="fade-up">🏠 Demo House Modes</h2>
        <p style={{ marginBottom: '2rem', color: '#4b5563', fontSize: '1rem' }}>Explore different property types and their unique features</p>
        <div className="demo-mode-controls" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          {demoModes.map(m => (
            <button key={m.id} className={`btn ${demoMode === m.id ? 'active' : ''}`} onClick={() => setDemoMode(m.id)}>{m.title}</button>
          ))}
        </div>
        <div className="demo-mode-card" data-aos="fade-up">
          <h3>{demoModes.find(m => m.id === demoMode).title}</h3>
          <p>{demoModes.find(m => m.id === demoMode).desc}</p>
          <div style={{ display: 'flex', gap: 12 }}>
            <img src={ demoMode === 'Villa' ? 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb' : demoMode === '3BHK' ? 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4' : 'https://images.unsplash.com/photo-1600607687920-4e2a87b3132a'} alt="demo" style={{ width: 300, height: 180, objectFit: 'cover' }} />
            <div>
              <p><b>Highlights</b></p>
              <ul>
                <li>Smart layout</li>
                <li>Energy efficient materials</li>
                <li>Cost estimate available</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="available-houses">
        <h2 data-aos="fade-up">🏘️ Available Houses & Prices</h2>
        <p style={{ marginBottom: '2rem', color: '#4b5563', fontSize: '1rem' }}>Browse our curated collection of properties across different price ranges</p>
        <div className="houses-grid" data-aos="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          {listings.map(h => (
            <div key={h.id} className="house-card">
              <h4>{h.title}</h4>
              <p>Type: {h.type}</p>
              <p>Price: ₹{Number(h.price).toLocaleString('en-IN')}</p>
              <p>Contact: {h.contact}</p>
              <p>Email: {h.email}</p>
              <button className="btn" onClick={() => alert(`Contacting ${h.title} sales at ${h.contact}`)}>Contact Seller</button>
            </div>
          ))}
        </div>
      </section>

      <footer id="contact">
        <h3>📞 Contact Us</h3>
        <address>📧 Email: grihavriddhi@demo.com | 📱 Phone: +91 98765 43210</address>
        <p>&copy; 2025 GrihaVriddhi™ - Making Indian Homes Better | All rights reserved.</p>
      </footer>
    </div>
  );
};

export default GrihaVriddhi;
