# 📝 NoteVault - Notes Application

A modern, feature-rich notes application built with vanilla JavaScript, HTML, and CSS. Create, organize, search, and sync your notes with a clean and intuitive interface.

## ✨ Features

### Core Functionality
- ✅ **Create, Edit, Delete Notes** - Full CRUD operations with instant saves
- 🔍 **Smart Search** - Search notes by title, content, or tags in real-time
- 📂 **Categories** - Organize notes into Work, Personal, Ideas, and Todo categories
- 🏷️ **Tags** - Add and manage custom tags for better organization
- 💾 **Auto-Save** - Notes are automatically saved to local storage
- 📊 **Real-time Stats** - View note counts per category

### User Experience
- 🌓 **Dark Mode** - Toggle between light and dark themes
- 📱 **Responsive Design** - Works seamlessly on desktop and tablet
- 🎨 **Modern UI** - Clean, intuitive interface with smooth animations
- ⌚ **Word Count** - Track your writing with real-time word counter
- 📅 **Timestamps** - Track when notes were created and last modified

### Data Management
- 💾 **Local Storage** - All data stored locally for privacy
- 📥 **Export** - Export all notes as JSON backup
- 📤 **Import** - Import previously exported notes
- 🗑️ **Clear All** - Bulk delete all notes with confirmation
- ⟳ **Sync Status** - Visual indicator for synced/unsynced notes

### API Integration
- 🌐 **Server Sync** - Sync notes with backend server (JSONPlaceholder API as fallback)
- 🔄 **Offline First** - Works completely offline, syncs when available
- 🚀 **Graceful Degradation** - Handles API failures seamlessly

### View Options
- 📋 **List View** - Compact view with all details
- 📊 **Grid View** - Card-based layout for visual browsing

## 🚀 Quick Start

### Installation
1. Clone the repository or download the files
2. Open `index.html` in your web browser
3. Start creating notes!

No build process or dependencies required - runs entirely in the browser.

## 💻 Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Storage**: LocalStorage API
- **API Integration**: Fetch API with async/await
- **Compatibility**: All modern browsers (Chrome, Firefox, Safari, Edge)

## 📖 Usage Guide

### Creating a Note
1. Click the **"+ New Note"** button in the sidebar
2. Enter a title and start typing
3. (Optional) Add tags using the tag input
4. Select a category from the dropdown
5. Click **"Save Note"** when done

### Searching and Filtering
- Use the search bar to find notes by title, content, or tags
- Click category buttons to filter notes by category
- Click "All Notes" to see everything

### Organizing Notes
- Add multiple tags to notes for better organization
- Use categories to group related notes
- Tags appear as colored badges on note cards

### Exporting and Importing
1. Click **"Export Notes"** to download a JSON backup
2. Click **"Import Notes"** to restore from a backup file
3. Choose to merge or replace existing notes

### Syncing with Server
- Click the **⟳** (Sync) button to upload notes to the server
- Unsynced notes show "⟳ Unsynced" indicator
- Synced notes show "✓ Synced" indicator

### Dark Mode
- Click the **🌙** button in the header to toggle dark mode
- Your preference is saved automatically

## 🔗 API Integration

### Currently Integrated
- **JSONPlaceholder** - Free fake API for demo purposes
- Endpoint: `https://jsonplaceholder.typicode.com/posts`

### How to Use Your Own API

Edit the `app.js` file and update the API URL:

```javascript
this.apiUrl = 'YOUR_API_ENDPOINT';
```

The app sends notes with this structure:
```json
{
  "title": "Note title",
  "body": "Note content",
  "userId": 1
}
```

## 📁 File Structure

```
notes-app/
├── index.html      # Main HTML structure
├── style.css       # Styling and layout (with dark mode support)
├── app.js          # Application logic and API integration
└── README.md       # Documentation
```

## 🎨 Customization

### Change Theme Colors
Edit the CSS variables in `style.css`:

```css
:root {
  --accent-primary: #6366f1;
  --accent-secondary: #ec4899;
  --success: #10b981;
  --danger: #ef4444;
}
```

### Add New Categories
1. Add a new button in the `categories-list` section of `index.html`
2. Update the count display in `updateCounts()` method in `app.js`
3. The filtering will work automatically

### Customize Font
Update the font-family in the `:root` CSS selector to use your preferred font.

## 🔒 Privacy & Security

- All data is stored locally in your browser using LocalStorage
- No data is sent to external servers without your permission
- Export feature allows you to backup your data
- Clear All feature gives you control to delete everything

## 🐛 Troubleshooting

### Notes not saving?
- Check if LocalStorage is enabled in your browser
- Open DevTools (F12) and look for error messages

### Search not working?
- Make sure you're searching in the correct category
- Try clearing the search box and try again

### Dark mode not persisting?
- Check browser privacy settings and LocalStorage permissions

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 🚀 Performance

- **Lightweight**: ~15KB of code
- **Fast**: No external dependencies, instant loading
- **Efficient**: Uses event delegation and optimized rendering
- **Smooth**: Hardware-accelerated animations and transitions

## 🔮 Future Enhancements

Potential features for future versions:
- [ ] Rich text editor with formatting
- [ ] Nested notebooks/folders
- [ ] Collaboration features
- [ ] Mobile app with sync
- [ ] Markdown support
- [ ] Note sharing with encryption
- [ ] Advanced search with filters
- [ ] Note templates
- [ ] Voice notes
- [ ] Reminder notifications

## 📄 License

This project is open source and available for personal and commercial use.

## 👨‍💻 Development

### Local Development
- Open `index.html` directly in browser for instant preview
- Make changes to files and refresh the page
- Open DevTools Console for debugging

### Building an API Backend

Example Node.js/Express backend:

```javascript
const express = require('express');
const app = express();

app.use(express.json());

const notes = [];

app.post('/api/notes', (req, res) => {
  const note = { ...req.body, id: Date.now() };
  notes.push(note);
  res.json(note);
});

app.get('/api/notes', (req, res) => {
  res.json(notes);
});

app.listen(3000);
```

Then update `this.apiUrl` to point to your backend.

## 🤝 Contributing

Feel free to fork this project and submit improvements!

## 📧 Feedback

Have suggestions or found a bug? Feel free to reach out or create an issue.

---

**Made with ❤️ by Asad | Build your perfect note-taking app with NoteVault**
