const WEBHOOK_URL = 'https://soil-sensitive-yours-argued.trycloudflare.com/webhook/interview-file-upload';

  let mediaRecorder = null;
  let audioChunks = [];
  let isRecording = false;
  let timerInterval = null;
  let seconds = 0;

  const micBtn = document.getElementById('micBtn');
  const micIcon = document.getElementById('micIcon');
  const stopIcon = document.getElementById('stopIcon');
  const recorderCard = document.getElementById('recorderCard');
  const statusText = document.getElementById('statusText');
  const timerEl = document.getElementById('timer');
  const waveform = document.getElementById('waveform');
  const processingWrap = document.getElementById('processingWrap');
  const feedbackWrap = document.getElementById('feedbackWrap');
  const feedbackContent = document.getElementById('feedbackContent');
  const transcriptText = document.getElementById('transcriptText');
  const transcriptChip = document.getElementById('transcriptChip');
  const feedbackTimestamp = document.getElementById('feedbackTimestamp');
  const errorMsg = document.getElementById('errorMsg');

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  async function toggleRecording() {
    if (!isRecording) {
      await startRecording();
    } else {
      stopRecording();
    }
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
      mediaRecorder.onstop = handleStop;
      mediaRecorder.start();
      isRecording = true;

      micBtn.classList.add('recording');
      recorderCard.classList.add('recording');
      micIcon.style.display = 'none';
      stopIcon.style.display = 'block';
      statusText.textContent = 'Recording... tap to stop';
      statusText.classList.add('recording-text');
      timerEl.classList.add('visible');
      waveform.classList.add('visible');
      errorMsg.classList.remove('visible');

      seconds = 0;
      timerEl.textContent = formatTime(0);
      timerInterval = setInterval(() => {
        seconds++;
        timerEl.textContent = formatTime(seconds);
      }, 1000);
    } catch (err) {
      showError('Microphone access denied. Please allow microphone permissions and try again.');
    }
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(t => t.stop());
    }
    clearInterval(timerInterval);
    isRecording = false;

    micBtn.classList.remove('recording');
    recorderCard.classList.remove('recording');
    micIcon.style.display = 'block';
    stopIcon.style.display = 'none';
    statusText.textContent = 'Processing your response...';
    statusText.classList.remove('recording-text');
    micBtn.disabled = true;
    processingWrap.classList.add('visible');
    waveform.classList.remove('visible');
  }

  async function handleStop() {
    const blob = new Blob(audioChunks, { type: 'audio/mp4' });
    const formData = new FormData();
    formData.append('data', blob, 'recording.mp4');

    try {
      const res = await fetch(WEBHOOK_URL, { method: 'POST', body: formData });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      renderFeedback(data);
    } catch (err) {
      processingWrap.classList.remove('visible');
      micBtn.disabled = false;
      statusText.textContent = 'Tap to start recording';
      timerEl.classList.remove('visible');
      showError('Something went wrong. Check your workflow is active and try again.');
    }
  }

  function renderFeedback(data) {
    processingWrap.classList.remove('visible');

    const report = data.Feedback || JSON.stringify(data, null, 2);
    const transcript = data.report || data.Transcript || data.transcript || '';

    feedbackContent.innerHTML = formatMarkdown(report);

    if (transcript) {
      transcriptText.textContent = transcript;
      transcriptChip.style.display = 'block';
    }

    const now = new Date();
    feedbackTimestamp.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    feedbackWrap.classList.add('visible');
    feedbackWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });

    statusText.textContent = 'Analysis complete';
    timerEl.classList.remove('visible');
    micBtn.disabled = false;
  }

  function formatMarkdown(text) {
    return text
      .replace(/### (.*?)(\n|$)/g, '<p style="font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin:20px 0 8px;">$1</p>')
      .replace(/## (.*?)(\n|$)/g, '<p style="font-size:15px;font-weight:500;color:var(--text);margin:0 0 12px;">$1</p>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/- (.*?)(\n|$)/g, '<p style="padding-left:14px;border-left:2px solid var(--lavender-mid);margin:6px 0;color:var(--text-muted);">$1</p>')
      .replace(/\n\n/g, '<br>')
      .replace(/\n/g, '<br>');
  }

  function resetSession() {
    feedbackWrap.classList.remove('visible');
    statusText.textContent = 'Tap to start recording';
    timerEl.classList.remove('visible');
    transcriptChip.style.display = 'none';
    errorMsg.classList.remove('visible');
    feedbackContent.innerHTML = '';
    transcriptText.textContent = '';
    seconds = 0;
    timerEl.textContent = '0:00';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add('visible');
  }