import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Spinner from '@/components/common/Spinner';
import SetupPage from '@/pages/setup/SetupPage';

const ComponentPreview = import.meta.env.DEV
  ? lazy(() => import('@/pages/setup/ComponentPreview'))
  : null;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SetupPage />} />
        {import.meta.env.DEV && ComponentPreview && (
          <Route
            path="/component-preview"
            element={
              <Suspense fallback={<Spinner size="large" />}>
                <ComponentPreview />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<SetupPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
