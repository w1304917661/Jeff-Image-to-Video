import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { AppMode } from './types';
import { GenImage } from './views/GenImage';
import { EditImage } from './views/EditImage';
import { GenVideo } from './views/GenVideo';
import { GenSpeech } from './views/GenSpeech';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.TEXT_TO_IMAGE);

  const renderContent = () => {
    switch (mode) {
      case AppMode.TEXT_TO_IMAGE:
        return <GenImage />;
      case AppMode.IMAGE_TO_IMAGE:
        return <EditImage />;
      case AppMode.IMAGE_TO_VIDEO:
        return <GenVideo />;
      case AppMode.TEXT_TO_SPEECH:
        return <GenSpeech />;
      default:
        return <GenImage />;
    }
  };

  return (
    <Layout currentMode={mode} setMode={setMode}>
      {renderContent()}
    </Layout>
  );
};

export default App;