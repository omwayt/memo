import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [memos, setMemos] = useState(() => {
    const saved = localStorage.getItem('memos');
    return saved ? JSON.parse(saved) : [];
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const textareaRefs = useRef({});

  // 로컬 스토리지에 메모 저장
  useEffect(() => {
    localStorage.setItem('memos', JSON.stringify(memos));
  }, [memos]);

  // textarea 높이 자동 조절
  const autoResize = (textarea) => {
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    }
  };

  // 수정 모드일 때 textarea에 포커스 및 높이 조절
  useEffect(() => {
    if (editingId && textareaRefs.current[editingId]) {
      const textarea = textareaRefs.current[editingId];
      textarea.focus();
      autoResize(textarea);
    }
  }, [editingId]);

  // 새 메모 추가
  const addMemo = () => {
    const newMemo = {
      id: Date.now(),
      content: '',
      createdAt: new Date().toLocaleString('ko-KR'),
      updatedAt: new Date().toLocaleString('ko-KR')
    };
    setMemos([newMemo, ...memos]);
    setEditingId(newMemo.id);
    setSearchTerm('');
  };

  // 메모 수정
  const updateMemo = (id, content) => {
    setMemos(memos.map(memo =>
      memo.id === id
        ? { ...memo, content, updatedAt: new Date().toLocaleString('ko-KR') }
        : memo
    ));
  };

  // 메모 저장 (수정 모드 종료)
  const saveMemo = (id) => {
    setEditingId(null);
  };

  // 메모 삭제
  const deleteMemo = (id) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      setMemos(memos.filter(memo => memo.id !== id));
      if (editingId === id) {
        setEditingId(null);
      }
    }
  };

  // 수정 모드 시작
  const startEditing = (id) => {
    setEditingId(id);
  };

  // 검색 필터링 (수정 중인 메모는 항상 표시)
  const filteredMemos = memos.filter(memo =>
    memo.id === editingId || memo.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-container">
      {/* 네비게이션 바 */}
      <nav className="nav-extended deep-purple darken-1">
        <div className="nav-wrapper container">
          <a href="#!" className="brand-logo">
            <i className="material-icons left">note</i>
            메모 앱
          </a>
        </div>
        <div className="nav-content container">
          <div className="row" style={{ marginBottom: 0 }}>
            <div className="col s12 m8 l6">
              <div className="input-field search-field">
                <i className="material-icons prefix white-text">search</i>
                <input
                  id="search"
                  type="text"
                  className="white-text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <label htmlFor="search" className="white-text">메모 검색...</label>
                {searchTerm && (
                  <i 
                    className="material-icons suffix clear-btn white-text"
                    onClick={() => setSearchTerm('')}
                    style={{ cursor: 'pointer' }}
                  >
                    close
                  </i>
                )}
              </div>
            </div>
            <div className="col s12 m4 l6 right-align hide-on-small-only">
              <button 
                className="btn waves-effect waves-light pink accent-3"
                onClick={addMemo}
              >
                <i className="material-icons left">add</i>
                새 메모
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 모바일 플로팅 버튼 */}
      <div className="fixed-action-btn hide-on-med-and-up">
        <button 
          className="btn-floating btn-large waves-effect waves-light pink accent-3"
          onClick={addMemo}
        >
          <i className="material-icons">add</i>
        </button>
      </div>

      {/* 메인 컨텐츠 */}
      <main className="container main-content">
        {/* 통계 칩 */}
        <div className="section stats-section">
          <div className="chip deep-purple lighten-4">
            <i className="material-icons tiny">folder</i>
            총 {memos.length}개의 메모
          </div>
          {searchTerm && (
            <div className="chip pink lighten-4">
              <i className="material-icons tiny">search</i>
              검색 결과: {filteredMemos.length}개
            </div>
          )}
        </div>

        {filteredMemos.length === 0 ? (
          <div className="section center-align empty-section">
            <div className="card-panel grey lighten-4">
              <i className="material-icons large grey-text">
                {searchTerm ? 'search_off' : 'note_add'}
              </i>
              <h5 className="grey-text text-darken-1">
                {searchTerm ? '검색 결과가 없습니다' : '메모가 없습니다'}
              </h5>
              <p className="grey-text">
                {searchTerm 
                  ? '다른 검색어를 입력해보세요' 
                  : '새 메모 버튼을 눌러 메모를 추가해보세요!'}
              </p>
              {!searchTerm && (
                <button 
                  className="btn waves-effect waves-light deep-purple"
                  onClick={addMemo}
                >
                  <i className="material-icons left">add</i>
                  첫 메모 작성하기
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="row memo-grid">
            {filteredMemos.map(memo => (
              <div key={memo.id} className="col s12 m6 l4">
                <div className={`card memo-card ${editingId === memo.id ? 'editing z-depth-4' : 'z-depth-2'}`}>
                  <div className="card-content">
                    <div className="card-title-wrapper">
                      <span className="memo-date grey-text text-darken-1">
                        <i className="material-icons tiny">schedule</i>
                        {memo.updatedAt}
                      </span>
                    </div>
                    
                    <div className="memo-body">
                      {editingId === memo.id ? (
                        <textarea
                          ref={el => {
                            textareaRefs.current[memo.id] = el;
                            if (el) autoResize(el);
                          }}
                          value={memo.content}
                          onChange={(e) => {
                            updateMemo(memo.id, e.target.value);
                            autoResize(e.target);
                          }}
                          placeholder="메모를 입력하세요..."
                          className="materialize-textarea memo-textarea"
                        />
                      ) : (
                        <div 
                          className={`memo-text ${!memo.content ? 'empty-memo' : ''}`}
                          onClick={() => startEditing(memo.id)}
                        >
                          {memo.content || '(빈 메모 - 클릭하여 편집)'}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="card-action">
                    {editingId === memo.id ? (
                      <button 
                        className="btn-flat waves-effect waves-teal"
                        onClick={() => saveMemo(memo.id)}
                      >
                        <i className="material-icons left">save</i>
                        저장
                      </button>
                    ) : (
                      <button 
                        className="btn-flat waves-effect waves-purple"
                        onClick={() => startEditing(memo.id)}
                      >
                        <i className="material-icons left">edit</i>
                        수정
                      </button>
                    )}
                    <button 
                      className="btn-flat waves-effect waves-red red-text"
                      onClick={() => deleteMemo(memo.id)}
                    >
                      <i className="material-icons left">delete</i>
                      삭제
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 푸터 */}
      <footer className="page-footer deep-purple darken-1">
        <div className="container">
          <div className="row">
            <div className="col s12 center-align">
              <p className="white-text">
                메모 앱 - React + Materialize CSS
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
