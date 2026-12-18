import StartersGameHub from './StartersGameHub';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <StartersGameHub />
      </main>
      <footer className="py-4 px-4 text-center text-sm text-slate-500 border-t border-slate-200 bg-white/80">
        © 2026 <strong>DU TRUONG AN</strong> · Starters Game Hub. Bảo lưu mọi quyền.
      </footer>
    </div>
  );
}

export default App;