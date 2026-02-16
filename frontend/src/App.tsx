import { useState, useEffect } from 'react';
import { brainApi, memoryApi } from './services/api';
import { Brain, Memory } from './types';

interface BrainWithMemories extends Brain {
  memories: Memory[];
  selected: boolean;
}

function App() {
  const [brains, setBrains] = useState<BrainWithMemories[]>([]);
  const [selectedBrain, setSelectedBrain] = useState<BrainWithMemories | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateBrain, setShowCreateBrain] = useState(false);
  const [showCreateMemory, setShowCreateMemory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [newBrain, setNewBrain] = useState({ name: '', description: '' });
  const [newMemory, setNewMemory] = useState({ content: '', tags: '' });

  useEffect(() => {
    loadBrains();
  }, []);

  useEffect(() => {
    if (selectedBrain) {
      loadMemories(selectedBrain);
    }
  }, [selectedBrain]);

  const loadBrains = async () => {
    setLoading(true);
    try {
      const response = await brainApi.getAll();
      if (response.success && response.data) {
        setBrains(response.data.map(brain => ({
          ...brain,
          memories: [],
          selected: false
        })));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load brains');
    } finally {
      setLoading(false);
    }
  };

  const loadMemories = async (brain: Brain) => {
    try {
      const response = await memoryApi.getAll(brain.apiKey);
      if (response.success && response.data) {
        setBrains(prev => prev.map(b =>
          b.id === brain.id
            ? { ...b, memories: response.data!.items, selected: true }
            : { ...b, selected: false }
        ));
        setSelectedBrain(prev =>
          prev?.id === brain.id
            ? { ...prev, memories: response.data!.items }
            : prev
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load memories');
    }
  };

  const handleCreateBrain = async () => {
    if (!newBrain.name.trim()) return;

    try {
      const response = await brainApi.create({
        name: newBrain.name,
        description: newBrain.description
      });

      if (response.success && response.data) {
        setBrains(prev => [...prev, {
          ...response.data!,
          memories: [],
          selected: false
        }]);
        setNewBrain({ name: '', description: '' });
        setShowCreateBrain(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create brain');
    }
  };

  const handleDeleteBrain = async (brainId: string) => {
    if (!confirm('Are you sure you want to delete this brain and all its memories?')) return;

    try {
      await brainApi.delete(brainId);
      setBrains(prev => prev.filter(b => b.id !== brainId));
      if (selectedBrain?.id === brainId) {
        setSelectedBrain(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete brain');
    }
  };

  const handleCreateMemory = async () => {
    if (!selectedBrain || !newMemory.content.trim()) return;

    try {
      const response = await memoryApi.create(selectedBrain.apiKey, {
        content: newMemory.content,
        tags: newMemory.tags.split(',').map(t => t.trim()).filter(Boolean)
      });

      if (response.success && response.data) {
        setBrains(prev => prev.map(b =>
          b.id === selectedBrain.id
            ? { ...b, memories: [response.data!, ...b.memories] }
            : b
        ));
        setSelectedBrain(prev =>
          prev ? { ...prev, memories: [response.data!, ...prev.memories] } : prev
        );
        setNewMemory({ content: '', tags: '' });
        setShowCreateMemory(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create memory');
    }
  };

  const handleDeleteMemory = async (memoryId: string) => {
    if (!selectedBrain) return;
    if (!confirm('Are you sure you want to delete this memory?')) return;

    try {
      await memoryApi.delete(selectedBrain.apiKey, memoryId);
      setBrains(prev => prev.map(b =>
        b.id === selectedBrain.id
          ? { ...b, memories: b.memories.filter(m => m.id !== memoryId) }
          : b
      ));
      setSelectedBrain(prev =>
        prev ? { ...prev, memories: prev.memories.filter(m => m.id !== memoryId) } : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete memory');
    }
  };

  const handleSearch = async () => {
    if (!selectedBrain || !searchQuery.trim()) return;

    try {
      const response = await memoryApi.search(selectedBrain.apiKey, searchQuery);
      if (response.success && response.data) {
        setSelectedBrain(prev =>
          prev ? { ...prev, memories: response.data!.items } : prev
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search memories');
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    if (selectedBrain) {
      loadMemories(selectedBrain);
    }
  };

  return (
    <div>
      <header className="header">
        <div className="container">
          <h1>AI-Brain</h1>
        </div>
      </header>

      <main className="container">
        {error && <div className="error">{error}</div>}

        <div className="card">
          <h2>Brains</h2>
          <button className="btn btn-primary" onClick={() => setShowCreateBrain(true)}>
            Create New Brain
          </button>

          {loading ? (
            <div className="loading">Loading brains...</div>
          ) : brains.length === 0 ? (
            <div className="empty">No brains yet. Create one to get started!</div>
          ) : (
            <div className="brains-grid">
              {brains.map(brain => (
                <div key={brain.id} className="brain-card">
                  <h3>{brain.name}</h3>
                  {brain.description && <p className="description">{brain.description}</p>}
                  <div className="api-key">{brain.apiKey}</div>
                  <p className="meta">Memories: {brain.memories.length}</p>
                  <div className="actions">
                    <button
                      className={`btn ${selectedBrain?.id === brain.id ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setSelectedBrain(brain)}
                    >
                      {selectedBrain?.id === brain.id ? 'Selected' : 'Select'}
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDeleteBrain(brain.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedBrain && (
          <div className="card">
            <div className="section-header">
              <h2>Memories — {selectedBrain.name}</h2>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Search memories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button className="btn btn-primary" onClick={handleSearch}>Search</button>
              <button className="btn btn-secondary" onClick={clearSearch}>Clear</button>
              <button className="btn btn-primary" onClick={() => setShowCreateMemory(true)}>
                Add Memory
              </button>
            </div>

            {loading ? (
              <div className="loading">Loading memories...</div>
            ) : selectedBrain.memories.length === 0 ? (
              <div className="empty">No memories yet. Add one to get started!</div>
            ) : (
              <div>
                {selectedBrain.memories.map(memory => (
                  <div key={memory.id} className="memory-card">
                    <p>{memory.content}</p>
                    {memory.tags.length > 0 && (
                      <div className="tags">
                        {memory.tags.map(tag => (
                          <span key={tag} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                    <p className="timestamp">
                      {new Date(memory.createdAt).toLocaleString()}
                    </p>
                    <button
                      className="btn btn-delete-small"
                      onClick={() => handleDeleteMemory(memory.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {showCreateBrain && (
        <div className="modal-overlay" onClick={() => setShowCreateBrain(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Create New Brain</h2>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={newBrain.name}
                onChange={e => setNewBrain(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter brain name"
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newBrain.description}
                onChange={e => setNewBrain(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter brain description (optional)"
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreateBrain(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateBrain}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateMemory && (
        <div className="modal-overlay" onClick={() => setShowCreateMemory(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Add New Memory</h2>
            <div className="form-group">
              <label>Content</label>
              <textarea
                value={newMemory.content}
                onChange={e => setNewMemory(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Enter memory content"
              />
            </div>
            <div className="form-group">
              <label>Tags (comma-separated)</label>
              <input
                type="text"
                value={newMemory.tags}
                onChange={e => setNewMemory(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="tag1, tag2, tag3"
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreateMemory(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateMemory}>
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
