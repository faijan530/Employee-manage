import Card from '@/components/common/Card';
import '@/styles/pages/modulePlaceholder.css';

function ModulePlaceholderPage({ title, description = 'This module will be implemented in an upcoming phase.' }) {
  return (
    <section className="placeholder-page">
      <Card title={title}>
        <p className="placeholder-page__text">{description}</p>
      </Card>
    </section>
  );
}

export default ModulePlaceholderPage;
