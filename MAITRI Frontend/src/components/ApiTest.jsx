import { useState } from 'react';
import ApiService from '../services/api';

const ApiTest = () => {
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testHealthEndpoint = async () => {
    setLoading(true);
    try {
      const result = await ApiService.healthCheck();
      setTestResult({ success: true, data: result });
    } catch (error) {
      setTestResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    setLoading(true);
    try {
      // Try to login with a test account (you might need to create one first)
      const result = await ApiService.login("test@example.com", "password123");
      setTestResult({ success: true, data: result });
    } catch (error) {
      setTestResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testRegistration = async () => {
    setLoading(true);
    try {
      // Generate unique email using timestamp
      const timestamp = Date.now();
      const testUser = {
        fullName: "Test User",
        email: `test${timestamp}@example.com`,  // Unique email each time
        password: "password123",
        age: 25
      };
      console.log('Registering user with email:', testUser.email);
      const result = await ApiService.register(testUser);
      setTestResult({ success: true, data: result });
    } catch (error) {
      setTestResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3>API Connection Test</h3>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2 mb-3">
                <button 
                  className="btn btn-primary" 
                  onClick={testHealthEndpoint}
                  disabled={loading}
                >
                  {loading ? 'Testing...' : 'Test Health Endpoint'}
                </button>
                <button 
                  className="btn btn-success" 
                  onClick={testRegistration}
                  disabled={loading}
                >
                  {loading ? 'Testing...' : 'Test Registration (New User)'}
                </button>
                <button 
                  className="btn btn-info" 
                  onClick={testLogin}
                  disabled={loading}
                >
                  {loading ? 'Testing...' : 'Test Login (Existing User)'}
                </button>
              </div>
              
              {testResult && (
                <div className={`alert ${testResult.success ? 'alert-success' : 'alert-danger'}`}>
                  <h5>{testResult.success ? 'Success!' : 'Error!'}</h5>
                  <pre>{JSON.stringify(testResult.success ? testResult.data : testResult.error, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiTest;
