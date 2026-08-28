// Notes App - Main Application Logic
// Features: CRUD operations, API sync, localStorage, search, categories, tags, dark mode

class NotesApp {
  constructor() {
    this.notes = [];
    this.currentNote = null;
    this.currentCategory = 'all';
    this.currentView = 'list';
    this.apiUrl = 'https://jsonplaceholder.typicode.com/posts'; // Fallback API
    this.localStorageKey = 'notesApp_data';
    this.themeKey = 'notesApp_theme';

    this.init();
  }

  init() {
    this.loadNotes();
    this.setupEventListeners();
    this.loadTheme();
    this.render();
  }

  // ============ DATA MANAGEMENT ============

  loadNotes() {
    const stored = localStorage.getItem(this.localStorageKey);
    this.notes = stored ? JSON.parse(stored) : [];
  }

  saveNotes() {
    localStorage.setItem(this.localStorageKey, JSON.stringify(this.notes));
  }

  createNote(title = 'Untitled', category = 'personal', content = '') {
    const note = {
      id: Date.now(),
      title,
      content,
      category,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      synced: false,
    };
    this.notes.unshift(note);
    this.saveNotes();
    return note;
  }

  updateNote(id, updates) {
    const note = this.notes.find(n => n.id === id);
    if (note) {
      Object.assign(note, updates, { updatedAt: new Date().toISOString() });
      this.saveNotes();
    }
    return note;
  }

  deleteNote(id) {
    this.notes = this.notes.filter(n => n.id !== id);
    this.saveNotes();
  }

  getNotes() {
    let filtered = this.notes;

    // Filter by category
    if (this.currentCategory !== 'all') {
      filtered = filtered.filter(n => n.category === this.currentCategory);
    }

    // Filter by search
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    if (searchTerm) {
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(searchTerm) ||
        n.content.toLowerCase().includes(searchTerm) ||
        n.tags.some(t => t.toLowerCase().includes(searchTerm))
      );
    }

    return filtered;
  }

  // ============ API INTEGRATION ============

  async syncWithServer() {
    const syncBtn = document.getElementById('syncBtn');
    syncBtn.classList.add('syncing');

    try {
      // Get unsynced notes
      const unsyncedNotes = this.notes.filter(n => !n.synced);

      if (unsyncedNotes.length === 0) {
        this.showToast('All notes are synced!', 'info');
        return;
      }

      // Simulate syncing (JSONPlaceholder is read-only)
      for (const note of unsyncedNotes.slice(0, 3)) {
        await this.pushNoteToServer(note);
      }

      this.showToast(`Synced ${Math.min(unsyncedNotes.length, 3)} notes!`, 'success');
    } catch (error) {
      console.error('Sync error:', error);
      this.showToast('Sync failed. Working offline.', 'error');
    } finally {
      syncBtn.classList.remove('syncing');
    }
  }

  async pushNoteToServer(note) {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: note.title,
          body: note.content,
          userId: 1,
        }),
      });

      if (response.ok) {
        note.synced = true;
        this.saveNotes();
      }
    } catch (error) {
      console.error('Push error:', error);
    }
  }

  // ============ SEARCH & FILTER ============

  updateCategoryFilter(category) {
    this.currentCategory = category;
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === category);
    });
    this.render();
  }

  updateViewMode(view) {
    this.currentView = view;
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    if (view === 'grid') {
      document.getElementById('gridViewBtn').classList.add('active');
      document.getElementById('notesContainer').classList.add('notes-grid');
      document.getElementById('notesContainer').classList.remove('notes-list');
    } else {
      document.getElementById('listViewBtn').classList.add('active');
      document.getElementById('notesContainer').classList.add('notes-list');
      document.getElementById('notesContainer').classList.remove('notes-grid');
    }
    this.render();
  }

  // ============ EDITOR ============

  openEditor(noteId = null) {
    const editor = document.getElementById('noteEditor');
    const deleteBtn = document.getElementById('deleteNoteBtn');

    if (noteId) {
      this.currentNote = this.notes.find(n => n.id === noteId);
      document.getElementById('noteTitle').value = this.currentNote.title;
      document.getElementById('noteContent').value = this.currentNote.content;
      document.getElementById('noteCategory').value = this.currentNote.category;
      document.querySelector('.editor-header h2').textContent = 'Edit Note';
      deleteBtn.style.display = 'block';
      this.renderTags(this.currentNote.tags);
    } else {
      this.currentNote = null;
      document.getElementById('noteTitle').value = '';
      document.getElementById('noteContent').value = '';
      document.getElementById('noteCategory').value = 'personal';
      document.getElementById('tagInput').value = '';
      document.getElementById('tagsList').innerHTML = '';
      document.querySelector('.editor-header h2').textContent = 'New Note';
      deleteBtn.style.display = 'none';
    }

    editor.classList.add('open');
    document.getElementById('noteTitle').focus();
  }

  closeEditor() {
    document.getElementById('noteEditor').classList.remove('open');
    this.currentNote = null;
  }

  saveNote() {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    const category = document.getElementById('noteCategory').value;
    const tags = Array.from(document.querySelectorAll('.tag-item')).map(el =>
      el.textContent.replace('✕', '').trim()
    );

    if (!title && !content) {
      this.showToast('Note cannot be empty', 'warning');
      return;
    }

    if (this.currentNote) {
      this.updateNote(this.currentNote.id, { title, content, category, tags });
      this.showToast('Note updated!', 'success');
    } else {
      this.createNote(title, category, content);
      this.notes[0].tags = tags;
      this.saveNotes();
      this.showToast('Note created!', 'success');
    }

    this.closeEditor();
    this.render();
  }

  deleteCurrentNote() {
    if (!this.currentNote) return;

    this.showModal(
      'Delete Note?',
      'This action cannot be undone.',
      () => {
        this.deleteNote(this.currentNote.id);
        this.closeEditor();
        this.render();
        this.showToast('Note deleted!', 'success');
      }
    );
  }

  // ============ TAGS ============

  addTag() {
    const input = document.getElementById('tagInput');
    const tags = input.value
      .split(',')
      .map(t => t.trim())
      .filter(t => t && !Array.from(document.querySelectorAll('.tag-item')).some(el =>
        el.textContent.includes(t)
      ));

    if (tags.length === 0) {
      this.showToast('Tag already exists or input is empty', 'warning');
      return;
    }

    tags.forEach(tag => {
      const tagItem = document.createElement('div');
      tagItem.className = 'tag-item';
      tagItem.innerHTML = `
        ${tag}
        <button class="tag-remove">✕</button>
      `;
      tagItem.querySelector('.tag-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        tagItem.remove();
      });
      document.getElementById('tagsList').appendChild(tagItem);
    });

    input.value = '';
  }

  renderTags(tags = []) {
    const container = document.getElementById('tagsList');
    container.innerHTML = '';
    tags.forEach(tag => {
      const tagItem = document.createElement('div');
      tagItem.className = 'tag-item';
      tagItem.innerHTML = `
        ${tag}
        <button class="tag-remove">✕</button>
      `;
      tagItem.querySelector('.tag-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        tagItem.remove();
      });
      container.appendChild(tagItem);
    });
  }

  // ============ RENDERING ============

  render() {
    const notes = this.getNotes();
    const container = document.getElementById('notesContainer');
    const emptyState = document.getElementById('emptyState');

    // Update counts
    this.updateCounts();

    // Update word count
    const content = document.getElementById('noteContent');
    if (content) {
      const words = content.value.trim().split(/\s+/).filter(w => w).length;
      document.getElementById('wordCount').textContent = `${words} words`;
    }

    if (notes.length === 0) {
      emptyState.style.display = 'flex';
      container.innerHTML = '';
      return;
    }

    emptyState.style.display = 'none';
    container.innerHTML = notes.map(note => this.createNoteCard(note)).join('');

    // Add event listeners
    document.querySelectorAll('.note-card').forEach(card => {
      card.addEventListener('click', () => this.openEditor(parseInt(card.dataset.id)));
    });
  }

  createNoteCard(note) {
    const preview = note.content.substring(0, 100).replace(/\n/g, ' ');
    const date = new Date(note.updatedAt).toLocaleDateString();
    const tagsHtml = note.tags.map(tag => `<span class="note-tag">${tag}</span>`).join('');
    const viewClass = this.currentView === 'grid' ? '' : 'list-view';

    return `
      <div class="note-card ${viewClass}" data-id="${note.id}">
        <div class="note-card-header">
          <div>
            <div class="note-title">${this.escapeHtml(note.title)}</div>
            <div class="note-category-badge">${note.category}</div>
          </div>
        </div>
        <p class="note-preview">${this.escapeHtml(preview)}</p>
        ${tagsHtml ? `<div class="note-tags">${tagsHtml}</div>` : ''}
        <div class="note-meta">
          <span class="note-date">${date}</span>
          ${note.synced ? '<span>✓ Synced</span>' : '<span>⟳ Unsynced</span>'}
        </div>
      </div>
    `;
  }

  updateCounts() {
    const counts = {
      all: this.notes.length,
      work: this.notes.filter(n => n.category === 'work').length,
      personal: this.notes.filter(n => n.category === 'personal').length,
      ideas: this.notes.filter(n => n.category === 'ideas').length,
      todo: this.notes.filter(n => n.category === 'todo').length,
    };

    Object.entries(counts).forEach(([cat, count]) => {
      const el = document.getElementById(`${cat}Count`);
      if (el) el.textContent = count;
    });
  }

  // ============ THEME ============

  loadTheme() {
    const theme = localStorage.getItem(this.themeKey) || 'light';
    if (theme === 'dark') {
      document.body.classList.add('dark');
      document.getElementById('themeToggle').textContent = '☀️';
    }
  }

  toggleTheme() {
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem(this.themeKey, isDark ? 'dark' : 'light');
    document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
  }

  // ============ IMPORT/EXPORT ============

  exportNotes() {
    const dataStr = JSON.stringify(this.notes, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `notes_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    this.showToast('Notes exported!', 'success');
  }

  importNotes() {
    document.getElementById('fileInput').click();
  }

  handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (!Array.isArray(imported)) throw new Error('Invalid format');

        this.showModal(
          'Import Notes?',
          `Found ${imported.length} notes. Merge or replace?`,
          () => {
            // Merge
            const newNotes = imported.filter(n => !this.notes.find(ex => ex.id === n.id));
            this.notes.unshift(...newNotes);
            this.saveNotes();
            this.render();
            this.showToast(`Imported ${newNotes.length} notes!`, 'success');
          },
          () => {
            // Replace
            this.notes = imported;
            this.saveNotes();
            this.render();
            this.showToast('All notes replaced!', 'success');
          },
          'Merge',
          'Replace'
        );
      } catch (error) {
        this.showToast('Invalid file format', 'error');
      }
    };
    reader.readAsText(file);
  }

  clearAllNotes() {
    this.showModal(
      'Delete All Notes?',
      'This cannot be undone. All your notes will be permanently deleted.',
      () => {
        this.notes = [];
        this.saveNotes();
        this.render();
        this.showToast('All notes deleted!', 'success');
      }
    );
  }

  // ============ UI UTILITIES ============

  showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  showModal(title, message, onConfirm, onCancel = null, confirmText = 'Confirm', cancelText = 'Cancel') {
    const modal = document.getElementById('modal');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;

    const confirmBtn = document.getElementById('modalConfirm');
    const cancelBtn = document.getElementById('modalCancel');

    confirmBtn.textContent = confirmText;
    cancelBtn.textContent = cancelText;

    confirmBtn.onclick = () => {
      modal.classList.remove('show');
      onConfirm();
    };

    cancelBtn.onclick = () => {
      modal.classList.remove('show');
      onCancel?.();
    };

    modal.classList.add('show');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ============ EVENT LISTENERS ============

  setupEventListeners() {
    // New note buttons
    document.getElementById('newNoteBtn').addEventListener('click', () => this.openEditor());
    document.getElementById('emptyNewBtn').addEventListener('click', () => this.openEditor());

    // Editor
    document.getElementById('closeEditorBtn').addEventListener('click', () => this.closeEditor());
    document.getElementById('saveNoteBtn').addEventListener('click', () => this.saveNote());
    document.getElementById('deleteNoteBtn').addEventListener('click', () => this.deleteCurrentNote());

    // Tags
    document.getElementById('addTagBtn').addEventListener('click', () => this.addTag());
    document.getElementById('tagInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.addTag();
      }
    });

    // Search
    document.getElementById('searchInput').addEventListener('input', () => this.render());

    // Categories
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', () => this.updateCategoryFilter(btn.dataset.category));
    });

    // View toggle
    document.getElementById('gridViewBtn').addEventListener('click', () => this.updateViewMode('grid'));
    document.getElementById('listViewBtn').addEventListener('click', () => this.updateViewMode('list'));

    // Theme
    document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

    // Sync
    document.getElementById('syncBtn').addEventListener('click', () => this.syncWithServer());

    // Tools
    document.getElementById('exportBtn').addEventListener('click', () => this.exportNotes());
    document.getElementById('importBtn').addEventListener('click', () => this.importNotes());
    document.getElementById('clearBtn').addEventListener('click', () => this.clearAllNotes());

    // File import
    document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileImport(e));

    // Word count on input
    document.getElementById('noteContent').addEventListener('input', () => this.render());
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new NotesApp();
});
