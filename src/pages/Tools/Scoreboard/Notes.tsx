import { useState } from 'react';
import { Heading } from '@chakra-ui/react';
import Textarea from '../../../components/Textarea';

function Notes() {
  const [inputText, setInputText] = useState<string>('');

  return (
    <>
      <Heading as="h2" mt={4}>
        Notes
      </Heading>
      <Textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
    </>
  );
}

export default Notes;
