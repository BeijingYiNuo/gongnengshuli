export class FileUploader {
  constructor(container, { onFile, accept = '.pdf,.doc,.docx,.txt', label = '点击或拖拽上传简历' }) {
    this.container = container;
    this.onFile = onFile;

    const el = document.createElement('div');
    el.className = 'file-uploader';
    el.tabIndex = 0;
    el.innerHTML = `
      <div class="file-uploader__icon">📁</div>
      <div class="file-uploader__text"><strong>${label}</strong><br/>支持 PDF、Word、TXT 格式</div>
      <input type="file" accept="${accept}" style="display:none" />
    `;
    container.appendChild(el);

    const fileInput = el.querySelector('input');

    el.addEventListener('click', () => fileInput.click());
    el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('dragover'); });
    el.addEventListener('dragleave', () => el.classList.remove('dragover'));
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && this.onFile) this.onFile(file);
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (file && this.onFile) this.onFile(file);
      fileInput.value = '';
    });
  }
}
