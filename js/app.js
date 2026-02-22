/**
 * Main application logic for AI Resume Generator
 */

(function () {
  // ===== Theme Toggle =====
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // ===== API Key =====
  const apiKeyInput = document.getElementById('apiKeyInput');
  const saveApiKeyBtn = document.getElementById('saveApiKey');
  const apiKeyStatus = document.getElementById('apiKeyStatus');
  const toggleKeyVisibility = document.getElementById('toggleKeyVisibility');

  // Load saved key
  const savedKey = GeminiAPI.getApiKey();
  if (savedKey) {
    apiKeyInput.value = savedKey;
    apiKeyStatus.textContent = 'Key saved in browser';
    apiKeyStatus.className = 'api-key-status success';
  }

  saveApiKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
      apiKeyStatus.textContent = 'Please enter a valid API key';
      apiKeyStatus.className = 'api-key-status error';
      return;
    }
    GeminiAPI.setApiKey(key);
    apiKeyStatus.textContent = 'Key saved in browser';
    apiKeyStatus.className = 'api-key-status success';
    showToast('API key saved successfully', 'success');
  });

  toggleKeyVisibility.addEventListener('click', () => {
    apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
  });

  // ===== Step Navigation =====
  const stepIndicators = document.querySelectorAll('.step-indicator');
  const formSteps = document.querySelectorAll('.form-step');
  let currentStep = 1;

  function goToStep(step) {
    formSteps.forEach(s => s.classList.remove('active'));
    stepIndicators.forEach(s => s.classList.remove('active'));

    document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
    document.querySelector(`.step-indicator[data-step="${step}"]`).classList.add('active');

    // Mark previous steps as completed
    stepIndicators.forEach(ind => {
      const s = parseInt(ind.dataset.step);
      if (s < step) ind.classList.add('completed');
      else ind.classList.remove('completed');
    });

    currentStep = step;
  }

  // Step indicator click
  stepIndicators.forEach(ind => {
    ind.addEventListener('click', () => goToStep(parseInt(ind.dataset.step)));
  });

  // Next/Prev buttons
  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.next)));
  });
  document.querySelectorAll('[data-prev]').forEach(btn => {
    btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.prev)));
  });

  // ===== Dynamic Experience Entries =====
  const experienceContainer = document.getElementById('experienceContainer');
  let expCount = 1;

  document.getElementById('addExperience').addEventListener('click', () => {
    const entry = document.createElement('div');
    entry.className = 'experience-entry';
    entry.dataset.index = expCount;
    entry.innerHTML = `
      <button class="entry-remove" type="button">&times;</button>
      <div class="form-group">
        <label>Job Title</label>
        <input type="text" class="exp-title" placeholder="Software Engineer">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Company</label>
          <input type="text" class="exp-company" placeholder="Google">
        </div>
        <div class="form-group">
          <label>Duration</label>
          <input type="text" class="exp-duration" placeholder="Jan 2022 – Present">
        </div>
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea class="exp-description" rows="3" placeholder="Describe your responsibilities and achievements..."></textarea>
      </div>
    `;
    experienceContainer.appendChild(entry);
    entry.querySelector('.entry-remove').addEventListener('click', () => entry.remove());
    expCount++;
  });

  // ===== Dynamic Education Entries =====
  const educationContainer = document.getElementById('educationContainer');
  let eduCount = 1;

  document.getElementById('addEducation').addEventListener('click', () => {
    const entry = document.createElement('div');
    entry.className = 'education-entry';
    entry.dataset.index = eduCount;
    entry.innerHTML = `
      <button class="entry-remove" type="button">&times;</button>
      <div class="form-group">
        <label>Degree</label>
        <input type="text" class="edu-degree" placeholder="B.S. Computer Science">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Institution</label>
          <input type="text" class="edu-institution" placeholder="MIT">
        </div>
        <div class="form-group">
          <label>Year</label>
          <input type="text" class="edu-year" placeholder="2018 – 2022">
        </div>
      </div>
      <div class="form-group">
        <label>Details <span class="optional">(optional)</span></label>
        <textarea class="edu-details" rows="2" placeholder="GPA, honors, relevant coursework..."></textarea>
      </div>
    `;
    educationContainer.appendChild(entry);
    entry.querySelector('.entry-remove').addEventListener('click', () => entry.remove());
    eduCount++;
  });

  // ===== Collect Form Data =====
  function collectFormData() {
    const experience = [];
    document.querySelectorAll('.experience-entry').forEach(entry => {
      const title = entry.querySelector('.exp-title').value.trim();
      const company = entry.querySelector('.exp-company').value.trim();
      if (title || company) {
        experience.push({
          title,
          company,
          duration: entry.querySelector('.exp-duration').value.trim(),
          description: entry.querySelector('.exp-description').value.trim(),
        });
      }
    });

    const education = [];
    document.querySelectorAll('.education-entry').forEach(entry => {
      const degree = entry.querySelector('.edu-degree').value.trim();
      const institution = entry.querySelector('.edu-institution').value.trim();
      if (degree || institution) {
        education.push({
          degree,
          institution,
          year: entry.querySelector('.edu-year').value.trim(),
          details: entry.querySelector('.edu-details').value.trim(),
        });
      }
    });

    return {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      location: document.getElementById('location').value.trim(),
      linkedin: document.getElementById('linkedin').value.trim(),
      portfolio: document.getElementById('portfolio').value.trim(),
      experience,
      education,
      technicalSkills: document.getElementById('technicalSkills').value.trim(),
      softSkills: document.getElementById('softSkills').value.trim(),
      certifications: document.getElementById('certifications').value.trim(),
      jobDescription: document.getElementById('jobDescription').value.trim(),
    };
  }

  // ===== Validate Form =====
  function validateForm(data) {
    if (!data.fullName) return 'Please enter your full name.';
    if (!data.email) return 'Please enter your email.';
    if (data.experience.length === 0) return 'Please add at least one work experience.';
    if (data.education.length === 0) return 'Please add at least one education entry.';
    if (!data.technicalSkills) return 'Please enter your technical skills.';
    if (!data.jobDescription) return 'Please paste a target job description.';
    return null;
  }

  // ===== Render Resume =====
  let currentResumeData = null;
  let currentFormData = null;

  function renderResume(aiData, formData, template) {
    const preview = document.getElementById('resumePreview');
    const contactParts = [formData.email, formData.phone, formData.location]
      .filter(Boolean)
      .map(c => `<span>${escapeHtml(c)}</span>`)
      .join('');

    const links = [];
    if (formData.linkedin) links.push(`<span>${escapeHtml(formData.linkedin)}</span>`);
    if (formData.portfolio) links.push(`<span>${escapeHtml(formData.portfolio)}</span>`);

    const experienceHtml = (aiData.experience || []).map(exp => `
      <div class="resume-entry">
        <div class="resume-entry-title">${escapeHtml(exp.title)} — ${escapeHtml(exp.company)}</div>
        <div class="resume-entry-subtitle">${escapeHtml(exp.duration)}</div>
        <ul>${(exp.bullets || []).map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      </div>
    `).join('');

    const educationHtml = (aiData.education || []).map(edu => `
      <div class="resume-entry">
        <div class="resume-entry-title">${escapeHtml(edu.degree)}</div>
        <div class="resume-entry-subtitle">${escapeHtml(edu.institution)} — ${escapeHtml(edu.year)}</div>
        ${edu.details ? `<p>${escapeHtml(edu.details)}</p>` : ''}
      </div>
    `).join('');

    const technicalSkills = (aiData.skills?.technical || []).map(s =>
      `<span class="skill-tag">${escapeHtml(s)}</span>`
    ).join(template === 'modern' ? '' : ', ');

    const softSkills = (aiData.skills?.soft || []).filter(Boolean);
    const certs = (aiData.skills?.certifications || []).filter(Boolean);

    let skillsSection = `
      <div class="resume-section">
        <div class="resume-section-title">Skills</div>
        <div class="resume-skills">${technicalSkills}</div>
        ${softSkills.length ? `<p style="margin-top:0.4rem;font-size:0.82rem;color:#555;"><strong>Soft Skills:</strong> ${softSkills.map(escapeHtml).join(', ')}</p>` : ''}
        ${certs.length ? `<p style="margin-top:0.3rem;font-size:0.82rem;color:#555;"><strong>Certifications:</strong> ${certs.map(escapeHtml).join(', ')}</p>` : ''}
      </div>
    `;

    preview.innerHTML = `
      <div class="resume-content template-${template}">
        <div class="resume-header">
          <div class="resume-name">${escapeHtml(formData.fullName)}</div>
          <div class="resume-contact">${contactParts}${links.join('')}</div>
        </div>

        ${aiData.summary ? `
        <div class="resume-section">
          <div class="resume-section-title">Professional Summary</div>
          <p>${escapeHtml(aiData.summary)}</p>
        </div>
        ` : ''}

        <div class="resume-section">
          <div class="resume-section-title">Experience</div>
          ${experienceHtml}
        </div>

        <div class="resume-section">
          <div class="resume-section-title">Education</div>
          ${educationHtml}
        </div>

        ${skillsSection}
      </div>
    `;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  // ===== Template Selector =====
  const templateSelect = document.getElementById('templateSelect');
  templateSelect.addEventListener('change', () => {
    if (currentResumeData && currentFormData) {
      renderResume(currentResumeData, currentFormData, templateSelect.value);
    }
  });

  // ===== Generate Resume =====
  const generateBtn = document.getElementById('generateBtn');
  const loadingOverlay = document.getElementById('loadingOverlay');
  const downloadPdfBtn = document.getElementById('downloadPdf');

  generateBtn.addEventListener('click', async () => {
    const formData = collectFormData();
    const error = validateForm(formData);
    if (error) {
      showToast(error, 'error');
      return;
    }

    if (!GeminiAPI.getApiKey()) {
      showToast('Please save your Gemini API key first.', 'error');
      return;
    }

    loadingOverlay.classList.add('active');
    generateBtn.disabled = true;

    try {
      const aiData = await GeminiAPI.generateResume(formData);
      currentResumeData = aiData;
      currentFormData = formData;
      renderResume(aiData, formData, templateSelect.value);
      downloadPdfBtn.disabled = false;
      showToast('Resume generated successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      loadingOverlay.classList.remove('active');
      generateBtn.disabled = false;
    }
  });

  // ===== Download PDF =====
  downloadPdfBtn.addEventListener('click', async () => {
    const resumeEl = document.getElementById('resumePreview');
    if (!resumeEl.querySelector('.resume-content')) {
      showToast('Generate a resume first.', 'error');
      return;
    }

    downloadPdfBtn.disabled = true;
    showToast('Preparing PDF...', 'success');

    try {
      const filename = (currentFormData?.fullName || 'resume').replace(/\s+/g, '_') + '_Resume.pdf';
      await PDFGenerator.download(resumeEl, filename);
      showToast('PDF downloaded!', 'success');
    } catch {
      showToast('PDF generation failed. Please try again.', 'error');
    } finally {
      downloadPdfBtn.disabled = false;
    }
  });

  // ===== Toast Notifications =====
  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = '0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
})();
