// Custom flaming arrow cursor
const cur = document.getElementById('cur');
let lastX = 0, lastY = 0, rotation = 0;
document.addEventListener('mousemove', e => {
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  if (dx !== 0 || dy !== 0) {
    rotation = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    cur.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
    lastX = e.clientX;
    lastY = e.clientY;
  }
  cur.style.left = e.clientX + 'px';
  cur.style.top = e.clientY + 'px';
});

// Reveal
const obs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) setTimeout(() => e.target.classList.add('in'), i * 80);
  });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// Skill bars
const sObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting)
      e.target.querySelectorAll('.skill-fill').forEach(b => b.style.width = b.dataset.w + '%');
  });
}, { threshold: 0.2 });
document.querySelectorAll('#skillsArea').forEach(el => sObs.observe(el));

// Active nav
const secs = document.querySelectorAll('section[id]');
const links = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let cur = '';
  secs.forEach(s => { if (window.scrollY >= s.offsetTop - 200) cur = s.id; });
  links.forEach(a => { a.style.color = a.getAttribute('href') === '#' + cur ? 'var(--accent)' : ''; });
});

// Contact form submission to backend
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button');
  const originalText = btn.innerHTML;

  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  const formData = new FormData(form);
  const data = {
    name: formData.get('name') || form.querySelector('input[type="text"]').value,
    email: formData.get('email') || form.querySelector('input[type="email"]').value,
    message: formData.get('message') || form.querySelector('textarea').value
  };

  try {
    const response = await fetch('/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.success) {
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Sent!';
      btn.style.background = '#28a745';
      form.reset();
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Error:', error);
    btn.innerHTML = '<i class="fa-solid fa-exclamation-triangle"></i> Failed';
    btn.style.background = '#dc3545';
  }

  setTimeout(() => {
    btn.innerHTML = originalText;
    btn.style.background = '';
    btn.disabled = false;
  }, 3000);
});

// Feedback form submission to backend
const fbForm = document.getElementById('feedbackForm');
if (fbForm) {
  fbForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button');
    const orig = btn.innerHTML;

    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    btn.disabled = true;

    const formData = new FormData(form);
    const data = {
      name: formData.get('name'),
      rating: formData.get('rating'),
      comment: formData.get('comment')
    };

    try {
      const res = await fetch('/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (result.success) {
        // Store feedback entry in browser localStorage
        const entryWithTimestamp = {
          name: data.name,
          rating: data.rating,
          comment: data.comment,
          date: new Date().toISOString()
        };

        // Retrieve existing entries or create new array
        const existingEntries = JSON.parse(localStorage.getItem('feedbackEntries') || '[]');
        existingEntries.push(entryWithTimestamp);

        // Save back to localStorage
        localStorage.setItem('feedbackEntries', JSON.stringify(existingEntries));

        // Developer console logs
        console.log('%c✓ Feedback saved to localStorage', 'color: #28a745; font-weight: bold');
        console.log('Entry:', entryWithTimestamp);
        console.log('Total stored entries:', existingEntries.length);
        console.log('View all entries: JSON.parse(localStorage.getItem("feedbackEntries"))');
        console.log('Feedback also saved on server in notes/feedback.txt');

        btn.innerHTML = '<i class="fa-solid fa-check"></i> Thank you!';
        btn.style.background = '#28a745';
        form.reset();
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      console.error('%c✗ Failed to submit feedback', 'color: #dc3545; font-weight: bold', err);
      btn.innerHTML = '<i class="fa-solid fa-exclamation-triangle"></i> Error';
      btn.style.background = '#dc3545';
    }

    setTimeout(() => {
      btn.innerHTML = orig;
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);
  });
}



// Admin download: server file protected by basic auth
const adminDownloadBtn = document.getElementById('downloadServerFeedback');
if (adminDownloadBtn) {
  adminDownloadBtn.addEventListener('click', async () => {
    const user = prompt('Admin username:');
    const pass = prompt('Password:');
    if (!user || !pass) return;

    const auth = btoa(`${user}:${pass}`);
    try {
      const res = await fetch('/download', {
        headers: { 'Authorization': 'Basic ' + auth }
      });
      if (!res.ok) {
        if (res.status === 401) alert('Authentication required');
        else if (res.status === 403) alert('Invalid credentials');
        else alert('Failed to download server feedback.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'server_feedback.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      console.log('%c✓ Server feedback downloaded', 'color: #28a745; font-weight: bold');
    } catch (err) {
      console.error(err);
      alert('Error fetching server feedback');
    }
  });
}

// Go Live button behavior: opens the current page in a new tab
// (removed in-page Go Live handler; use VS Code Live Server)

// Thank You Bubble Crackers Animation
const thankYouBubble = document.getElementById('thankYouBubble');
if (thankYouBubble) {
  thankYouBubble.addEventListener('click', (e) => {
    // Add bubble click animation
    thankYouBubble.classList.add('bubble-scale');
    setTimeout(() => {
      thankYouBubble.classList.remove('bubble-scale');
    }, 400);

    // Get bubble position
    const rect = thankYouBubble.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Create crackers array
    const crackers = ['🎉', '✨', '⭐', '🌟', '💫', '🎊', '🎈', '🎆'];
    const burstCount = 12;

    // Create bursting effect
    for (let i = 0; i < burstCount; i++) {
      const cracker = document.createElement('div');
      cracker.className = 'cracker burst';
      cracker.textContent = crackers[Math.floor(Math.random() * crackers.length)];

      // Random angle for each cracker
      const angle = (i / burstCount) * Math.PI * 2;
      const distance = 150;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      // Add random variation
      const randomX = (Math.random() - 0.5) * 30;
      const randomY = (Math.random() - 0.5) * 30;

      cracker.style.left = centerX + 'px';
      cracker.style.top = centerY + 'px';
      cracker.style.setProperty('--tx', (tx + randomX) + 'px');
      cracker.style.setProperty('--ty', (ty + randomY) + 'px');

      document.body.appendChild(cracker);

      // Remove cracker after animation
      setTimeout(() => {
        cracker.remove();
      }, 1200);
    }
  });
}
