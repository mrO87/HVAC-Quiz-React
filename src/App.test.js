import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios');

const mockQuestions = [
  {
    id: 1,
    question: 'Wat is de functie van een verdamper in een koelinstallatie?',
    options: [
      'Warmte afvoeren naar de omgeving',
      'Koelmiddel comprimeren',
      'Warmte opnemen uit de te koelen ruimte',
      'Koelmiddel expanderen naar hoge druk',
    ],
    correctAnswer: 'Warmte opnemen uit de te koelen ruimte',
    explanation: 'De verdamper absorbeert warmte uit de te koelen ruimte.',
  },
  {
    id: 2,
    question: 'Welk koelmiddel is een HFK?',
    options: ['R-717', 'R-744', 'R-134a', 'R-290'],
    correctAnswer: 'R-134a',
    explanation: 'R-134a is een HFK koelmiddel.',
  },
];

describe('App – HVAC Quiz', () => {
  beforeEach(() => {
    axios.get.mockResolvedValue({ data: mockQuestions });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('shows loading state initially', () => {
    render(<App />);
    expect(screen.getByText(/Vragen ophalen/i)).toBeInTheDocument();
  });

  test('renders start screen after questions load', async () => {
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText(/Start Quiz/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/HVAC Quiz/i)).toBeInTheDocument();
    expect(screen.getByText(/2 vragen beschikbaar/i)).toBeInTheDocument();
  });

  test('starts quiz and shows first question', async () => {
    render(<App />);
    await waitFor(() => screen.getByText(/Start Quiz/i));
    fireEvent.click(screen.getByText(/Start Quiz/i));
    await waitFor(() =>
      expect(screen.getByText(/Vraag 1/i)).toBeInTheDocument()
    );
  });

  test('selecting an answer shows explanation', async () => {
    render(<App />);
    await waitFor(() => screen.getByText(/Start Quiz/i));
    fireEvent.click(screen.getByText(/Start Quiz/i));
    await waitFor(() => screen.getByText(/Vraag 1/i));

    const options = screen.getAllByRole('button', { name: /[A-D]\s/i });
    fireEvent.click(options[0]);

    expect(screen.getByText(/Jouw antwoord/i)).toBeInTheDocument();
    expect(screen.getByText(/Volgende vraag/i)).toBeInTheDocument();
  });

  test('shows error message when API call fails', async () => {
    axios.get.mockRejectedValue(new Error('Network Error'));
    render(<App />);
    await waitFor(() =>
      expect(
        screen.getByText(/Vragen konden niet worden geladen/i)
      ).toBeInTheDocument()
    );
  });
});
