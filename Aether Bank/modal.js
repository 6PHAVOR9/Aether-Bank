// Custom Modal Popup System
class ModalPopup {
  constructor() {
    this.createModal();
  }

  createModal() {
    // Create modal overlay
    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    this.overlay.innerHTML = `
      <div class="modal-popup">
        <div class="modal-title">Aether Bank</div>
        <div class="modal-message"></div>
        <button class="modal-button">OK</button>
      </div>
    `;

    // Add to body
    document.body.appendChild(this.overlay);

    // Add event listener to close button
    const closeBtn = this.overlay.querySelector('.modal-button');
    closeBtn.addEventListener('click', () => this.hide());

    // Close on overlay click
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.hide();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.overlay.classList.contains('active')) {
        this.hide();
      }
    });
  }

  show(message, title = 'Aether Bank') {
    const titleEl = this.overlay.querySelector('.modal-title');
    const messageEl = this.overlay.querySelector('.modal-message');
    
    titleEl.textContent = title;
    messageEl.textContent = message;
    
    this.overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  hide() {
    this.overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Create global instance
window.modal = new ModalPopup();

// Replace all alert() calls with custom modal
window.showAlert = function(message, title = 'Aether Bank') {
  window.modal.show(message, title);
};

// Auto-replace alert calls
const originalAlert = window.alert;
window.alert = function(message, title) {
  window.showAlert(message, title);
};
