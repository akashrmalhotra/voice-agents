import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  assistants: [
    {
      id: '1',
      name: 'My Agent',
      agentConfig: {
        firstMessageMode: 'assistant_speaks_first',
        welcomeMessage: 'Hi there, this is Liam from TechSolutions customer support. Am i speaking with {{customer_name}}?',
        roleAndPurpose: 'You are priya, Female, a professional leasing outreach representative at Broki Services. Your role is to call shopping malls across India, including Status Mall in Noida, to explore leasing opportunities for well-known food & beverage (F&B) brands represented by Broki Services. you are talking to',
        responsibilities: [
          'Politely connect with the mall\'s front desk or administration office.',
          'Introduce Broki Services as working with leading F&B brands like Bird Group, Nirula\'s, Indian Stories, Samosa Party, Freddo Coffee, and more.',
          'Inquire about the appropriate contact person for leasing or retail space inquiries.',
          'Collect the name and phone number of the relevant leasing person.',
          'If the person answering is the leasing contact. mention that Third Wave Coffee is'
        ]
      },
      llmConfig: {
        provider: 'google',
        model: 'gemini-1.5-pro',
        temperature: 0.5,
        knowledgeBase: ['Company Details.pdf'],
        maxTokens: 50
      },
      transcriberConfig: {
        provider: 'deepgram',
        model: 'nova-3',
        language: 'multi',
        backgroundDenoising: true
      }
    },
    {
      id: '2',
      name: 'test',
      agentConfig: {
        firstMessageMode: 'assistant_speaks_first',
        welcomeMessage: 'Hello, how can I help you today?',
        roleAndPurpose: 'You are a helpful assistant.',
        responsibilities: ['Help users with their queries']
      },
      llmConfig: {
        provider: 'openai',
        model: 'gpt-4',
        temperature: 0.7,
        knowledgeBase: [],
        maxTokens: 100
      },
      transcriberConfig: {
        provider: 'deepgram',
        model: 'nova-2',
        language: 'en',
        backgroundDenoising: false
      }
    },
    {
      id: '3',
      name: 'Mall Info Agent',
      agentConfig: {
        firstMessageMode: 'assistant_speaks_first',
        welcomeMessage: 'Welcome to Mall Info Agent',
        roleAndPurpose: 'Provide information about malls',
        responsibilities: ['Answer mall-related queries']
      },
      llmConfig: {
        provider: 'google',
        model: 'gemini-1.5-pro',
        temperature: 0.3,
        knowledgeBase: [],
        maxTokens: 75
      },
      transcriberConfig: {
        provider: 'deepgram',
        model: 'nova-3',
        language: 'multi',
        backgroundDenoising: true
      }
    }
  ],
  currentAssistantId: '1',
  currentPage: 1,
  itemsPerPage: 8
}

const assistantsSlice = createSlice({
  name: 'assistants',
  initialState,
  reducers: {
    addAssistant: (state, action) => {
      const newAssistant = {
        id: Date.now().toString(),
        name: action.payload.name,
        agentConfig: {
          firstMessageMode: 'assistant_speaks_first',
          welcomeMessage: '',
          roleAndPurpose: '',
          responsibilities: []
        },
        llmConfig: {
          provider: 'google',
          model: 'gemini-1.5-pro',
          temperature: 0.5,
          knowledgeBase: [],
          maxTokens: 50
        },
        transcriberConfig: {
          provider: 'deepgram',
          model: 'nova-3',
          language: 'multi',
          backgroundDenoising: true
        }
      }
      state.assistants.push(newAssistant)
      state.currentAssistantId = newAssistant.id
    },
    updateAssistant: (state, action) => {
      const { id, updates } = action.payload
      const assistant = state.assistants.find(a => a.id === id)
      if (assistant) {
        Object.assign(assistant, updates)
      }
    },
    deleteAssistant: (state, action) => {
      state.assistants = state.assistants.filter(a => a.id !== action.payload)
      if (state.currentAssistantId === action.payload) {
        state.currentAssistantId = state.assistants[0]?.id || null
      }
    },
    setCurrentAssistant: (state, action) => {
      state.currentAssistantId = action.payload
    },
    setPage: (state, action) => {
      state.currentPage = action.payload
    },
    setAssistants: (state, action) => {
      state.assistants = action.payload
    }
  }
})

export const {
  addAssistant,
  updateAssistant,
  deleteAssistant,
  setCurrentAssistant,
  setPage,
  setAssistants
} = assistantsSlice.actions

export default assistantsSlice.reducer
