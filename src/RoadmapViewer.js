import React, { useState, useEffect, useRef, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { ChevronRight, Download, X, ExternalLink, BookOpen, Play, GraduationCap, Star, Globe, Rss } from 'lucide-react';
import './RoadmapViewer.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

/*  resource badge config  */
const RESOURCE_ICONS = {
  article: { icon: BookOpen, color: '#E8A735', bg: '#FFF8E7', label: 'Article' },
  video: { icon: Play, color: '#E53E3E', bg: '#FFF5F5', label: 'Video' },
  course: { icon: GraduationCap, color: '#3182CE', bg: '#EBF4FF', label: 'Course' },
  official: { icon: Star, color: '#805AD5', bg: '#FAF5FF', label: 'Official' },
  roadmap: { icon: Globe, color: '#38A169', bg: '#F0FFF4', label: 'Roadmap' },
  feed: { icon: Rss, color: '#DD6B20', bg: '#FFFAF0', label: 'Feed' },
};

/*  Main Component  */
const RoadmapViewer = ({ careerName, onClose }) => {
  const [roadmapData, setRoadmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedTopics, setExpandedTopics] = useState(new Set());
  const [selectedNode, setSelectedNode] = useState(null);
  const [nodeContent, setNodeContent] = useState(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const treeRef = useRef(null);


  const fetchRoadmap = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/roadmap/${encodeURIComponent(careerName)}`);
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || 'Failed to load roadmap');
        setLoading(false);
        return;
      }
      setRoadmapData(data);
      const autoExpand = new Set();
      (data.sections || []).slice(0, 3).forEach((_, idx) => autoExpand.add(idx));
      setExpandedTopics(autoExpand);
    } catch {
      setError('Could not connect to the server.');
    }
    setLoading(false);
  }, [careerName]);

  useEffect(() => { fetchRoadmap(); }, [fetchRoadmap]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        if (selectedNode) setSelectedNode(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, selectedNode]);

  /* fetch content for a node */
  const openNodeContent = async (nodeId, label) => {
    setSelectedNode({ id: nodeId, label });
    setContentLoading(true);
    setNodeContent(null);
    try {
      const res = await fetch(`${API_BASE}/roadmap/${encodeURIComponent(careerName)}/content/${nodeId}`);
      const data = await res.json();
      setNodeContent(data);
    } catch {
      setNodeContent({ title: label, description: 'Could not load resources.', resources: [] });
    }
    setContentLoading(false);
  };

  const toggleTopic = (idx) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleDownload = async () => {
    if (!treeRef.current) return;
    setDownloading(true);
    // Expand all sections for full capture
    if (roadmapData) {
      const all = new Set();
      roadmapData.sections.forEach((_, idx) => all.add(idx));
      setExpandedTopics(all);
    }
    await new Promise((r) => setTimeout(r, 600));
    try {
      const canvas = await html2canvas(treeRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      link.download = `${careerName.replace(/\s+/g, '_')}_Roadmap.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Download failed:', err);
    }
    setDownloading(false);
  };

  return (
    <div className="rm-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="rm-container">
        {/* Header */}
        <div className="rm-header">
          <div className="rm-header-content">
            <h2>{loading ? 'Loading Roadmap...' : (roadmapData?.title || careerName)}</h2>
            <p className="rm-subtitle">Your personalized career learning path</p>
          </div>
          <div className="rm-header-actions">
            {roadmapData && !loading && (
              <button className="rm-download-btn" onClick={handleDownload} disabled={downloading}>
                <Download size={16} />
                {downloading ? 'Saving...' : 'Download PNG'}
              </button>
            )}
            <button className="rm-close-btn" onClick={onClose}><X size={20} /></button>
          </div>
        </div>

        {/* Body */}
        <div className="rm-body">
          {loading && (
            <div className="rm-loading">
              <div className="rm-spinner" />
              <p>Fetching roadmap for {careerName}...</p>
            </div>
          )}

          {error && !loading && (
            <div className="rm-error">
              <div className="rm-error-icon">⚠️</div>
              <h3>Failed to Load Roadmap</h3>
              <p>{error}</p>
              <button className="rm-retry-btn" onClick={fetchRoadmap}>Try Again</button>
            </div>
          )}

          {roadmapData && !loading && !error && (
            <div className="rm-content-area">
              {/* Flowchart Tree */}
              <div className={`rm-flowchart ${selectedNode ? 'rm-flowchart-shrunk' : ''}`} ref={treeRef}>
                {roadmapData.sections.map((section, idx) => (
                  <div className="rm-section" key={section.id || idx}>
                    {/* Connector line */}
                    {idx > 0 && <div className="rm-connector-line" />}

                    {/* Topic Node */}
                    <div
                      className={`rm-node rm-node-topic ${expandedTopics.has(idx) ? 'rm-node-expanded' : ''}`}
                      onClick={() => openNodeContent(section.id, section.topic)}
                    >
                      <span className="rm-node-label">{section.topic}</span>
                      {section.subtopics.length > 0 && (
                        <button
                          className="rm-expand-btn"
                          onClick={(e) => { e.stopPropagation(); toggleTopic(idx); }}
                        >
                          <ChevronRight size={16} className={expandedTopics.has(idx) ? 'rm-chevron-open' : ''} />
                        </button>
                      )}
                    </div>

                    {/* Subtopic Nodes */}
                    {section.subtopics.length > 0 && expandedTopics.has(idx) && (
                      <div className="rm-subtopics">
                        <div className="rm-subtopic-connector" />
                        <div className="rm-subtopic-list">
                          {section.subtopics.map((sub) => (
                            <div
                              key={sub.id}
                              className="rm-node rm-node-subtopic"
                              onClick={() => openNodeContent(sub.id, sub.label)}
                            >
                              <span className="rm-node-label">{sub.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Resource Panel (slide-in) */}
              {selectedNode && (
                <div className="rm-panel">
                  <div className="rm-panel-header">
                    <button className="rm-panel-close" onClick={() => setSelectedNode(null)}>
                      <X size={18} />
                    </button>
                    <h3>{selectedNode.label}</h3>
                  </div>

                  <div className="rm-panel-body">
                    {contentLoading && (
                      <div className="rm-panel-loading">
                        <div className="rm-spinner rm-spinner-small" />
                        <p>Loading resources...</p>
                      </div>
                    )}

                    {!contentLoading && nodeContent && (
                      <>
                        {nodeContent.description && (
                          <p className="rm-panel-desc">{nodeContent.description}</p>
                        )}

                        {nodeContent.resources && nodeContent.resources.length > 0 && (
                          <div className="rm-resources">
                            <div className="rm-resources-divider">
                              <span className="rm-resources-badge">📚 Resources</span>
                            </div>
                            <div className="rm-resource-list">
                              {nodeContent.resources.map((res, rIdx) => {
                                const config = RESOURCE_ICONS[res.type] || RESOURCE_ICONS.article;
                                const Icon = config.icon;
                                return (
                                  <a
                                    key={rIdx}
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rm-resource-item"
                                  >
                                    <span className="rm-resource-type-badge" style={{ background: config.bg, color: config.color }}>
                                      <Icon size={12} />
                                      {config.label}
                                    </span>
                                    <span className="rm-resource-title">{res.title}</span>
                                    <ExternalLink size={14} className="rm-resource-ext" />
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {nodeContent.resources && nodeContent.resources.length === 0 && (
                          <div className="rm-no-resources">
                            <p>No additional resources available for this topic.</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoadmapViewer;
