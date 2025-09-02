'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';

// Mock poll data
const mockPolls = {
  '1': {
    id: '1',
    question: 'What is your favorite programming language?',
    options: [
      { id: '1', text: 'JavaScript' },
      { id: '2', text: 'Python' },
      { id: '3', text: 'TypeScript' },
      { id: '4', text: 'Rust' },
    ],
  },
  '2': {
    id: '2',
    question: 'Which frontend framework do you prefer?',
    options: [
      { id: '1', text: 'React' },
      { id: '2', text: 'Vue' },
      { id: '3', text: 'Angular' },
      { id: '4', text: 'Svelte' },
    ],
  },
};

export default function PollDetail() {
  const { id } = useParams();
  const [selectedOption, setSelectedOption] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  
  // Get poll data based on ID
  const pollId = Array.isArray(id) ? id[0] : id;
  const poll = mockPolls[pollId as string] || {
    id: '0',
    question: 'Poll not found',
    options: [],
  };

  const handleOptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedOption(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedOption) return;
    
    // Here you would normally send the vote to your backend
    console.log('Submitted vote:', {
      pollId: poll.id,
      optionId: selectedOption,
    });
    
    // Show thank you message
    setHasVoted(true);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-6">{poll.question}</h1>
        
        {