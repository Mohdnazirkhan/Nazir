"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, Mic, MicOff, Play, Pause, SkipBack, SkipForward, X, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const JarvisAssistant = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentCommand, setCurrentCommand] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeApp, setActiveApp] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    
    let animationFrameId: number;
    
    const draw = () => {
      if (!ctx) return;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw background particles
      ctx.fillStyle = isDarkMode ? 'rgba(100, 100, 255, 0.1)' : 'rgba(100, 100, 255, 0.05)';
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Draw central circle
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = 80;
      
      // Pulsing effect when listening
      const pulseRadius = isListening ? radius + Math.sin(Date.now() / 200) * 10 : radius;
      
      // Gradient for the circle
      const gradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, pulseRadius * 1.5
      );
      
      if (isListening) {
        gradient.addColorStop(0, isDarkMode ? 'rgba(100, 100, 255, 0.8)' : 'rgba(100, 100, 255, 0.6)');
        gradient.addColorStop(1, isDarkMode ? 'rgba(100, 100, 255, 0.1)' : 'rgba(100, 100, 255, 0.05)');
      } else {
        gradient.addColorStop(0, isDarkMode ? 'rgba(100, 100, 255, 0.3)' : 'rgba(100, 100, 255, 0.2)');
        gradient.addColorStop(1, isDarkMode ? 'rgba(100, 100, 255, 0.05)' : 'rgba(100, 100, 255, 0.02)');
      }
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Draw waveform when listening
      if (isListening) {
        ctx.strokeStyle = isDarkMode ? 'rgba(100, 200, 255, 0.8)' : 'rgba(100, 200, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        for (let i = 0; i < 360; i += 10) {
          const angle = (i * Math.PI) / 180;
          const waveHeight = 10 + Math.sin(Date.now() / 100 + i / 20) * 15;
          const x = centerX + Math.cos(angle) * (pulseRadius + waveHeight);
          const y = centerY + Math.sin(angle) * (pulseRadius + waveHeight);
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        ctx.stroke();
      }
      
      animationFrameId = requestAnimationFrame(draw);
    };
    
    draw();
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isListening, isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const toggleListening = () => {
    if (isProcessing) return;
    
    setIsListening(!isListening);
    if (!isListening) {
      // Simulate voice command recognition
      setIsProcessing(true);
      setCurrentCommand('Listening...');
      
      setTimeout(() => {
        const commands = [
          'Open YouTube',
          'Play music',
          'Show me the weather',
          'Open Notepad',
          'Search for AI news',
          'Close current app',
          'Increase volume',
          'Mute sound',
          'Fullscreen mode'
        ];
        const randomCommand = commands[Math.floor(Math.random() * commands.length)];
        setCurrentCommand(randomCommand);
        processCommand(randomCommand);
      }, 1500);
    }
  };

  const processCommand = (command: string) => {
    setIsProcessing(true);
    
    setTimeout(() => {
      let response = '';
      let appToActivate: string | null = null;
      let mediaAction: string | null = null;
      
      if (command.includes('YouTube')) {
        response = 'Opening YouTube in browser';
        appToActivate = 'YouTube';
      } else if (command.includes('music')) {
        response = 'Playing your favorite playlist';
        setIsPlaying(true);
      } else if (command.includes('weather')) {
        response = 'Showing current weather forecast';
      } else if (command.includes('Notepad')) {
        response = 'Opening Notepad application';
        appToActivate = 'Notepad';
      } else if (command.includes('search')) {
        response = 'Searching for AI news';
      } else if (command.includes('close')) {
        response = activeApp ? `Closing ${activeApp}` : 'Closing current application';
        appToActivate = null;
      } else if (command.includes('pause')) {
        response = 'Pausing media playback';
        setIsPlaying(false);
        mediaAction = 'pause';
      } else if (command.includes('play')) {
        response = 'Resuming media playback';
        setIsPlaying(true);
        mediaAction = 'play';
      } else if (command.includes('volume')) {
        if (command.includes('increase')) {
          setVolume(prev => Math.min(100, prev + 20));
          response = 'Increasing volume';
        } else if (command.includes('decrease')) {
          setVolume(prev => Math.max(0, prev - 20));
          response = 'Decreasing volume';
        }
      } else if (command.includes('mute')) {
        setIsMuted(!isMuted);
        response = isMuted ? 'Unmuting sound' : 'Muting sound';
      } else if (command.includes('fullscreen')) {
        setIsFullscreen(!isFullscreen);
        response = isFullscreen ? 'Exiting fullscreen mode' : 'Entering fullscreen mode';
      } else {
        response = 'Command understood. Executing now.';
      }
      
      setAiResponse(response);
      setActiveApp(appToActivate);
      setIsProcessing(false);
      
      // Show toast notification
      toast({
        title: "Command Processed",
        description: response,
      });
    }, 1000);
  };

  const desktopApps = [
    { id: 'notepad', name: 'Notepad', icon: '📝' },
    { id: 'paint', name: 'Paint', icon: '🎨' },
    { id: 'adobe', name: 'Adobe', icon: '📊' },
    { id: 'explorer', name: 'Explorer', icon: '📂' },
    { id: 'outlook', name: 'Outlook', icon: '📧' },
    { id: 'teams', name: 'MS Teams', icon: '👥' },
  ];

  const webApps = [
    { id: 'youtube', name: 'YouTube', icon: '▶️' },
    { id: 'google', name: 'Google', icon: '🔍' },
    { id: 'wikipedia', name: 'Wikipedia', icon: '📚' },
    { id: 'gmail', name: 'Gmail', icon: '✉️' },
    { id: 'yahoo', name: 'Yahoo Mail', icon: '📧' },
  ];

  const handleAppClick = (appName: string) => {
    if (isProcessing) return;
    
    setCurrentCommand(`Opening ${appName}`);
    processCommand(`Open ${appName}`);
  };

  const handleMediaControl = (action: string) => {
    if (isProcessing) return;
    
    setCurrentCommand(`${action} media`);
    processCommand(action);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Top Bar */}
      <div className="flex justify-between items-center p-4 border-b border-gray-700">
        <div className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          J.A.R.V.I.S
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-sm">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} | {currentTime.toLocaleDateString()}
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className={`rounded-full ${isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-200 text-gray-900'}`}
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={`rounded-full ${isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-200 text-gray-900'}`}
          >
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </Button>
          
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            isProcessing 
              ? 'bg-yellow-500/20 text-yellow-500' 
              : isListening 
                ? 'bg-green-500/20 text-green-500' 
                : 'bg-blue-500/20 text-blue-500'
          }`}>
            {isProcessing ? 'Processing...' : isListening ? 'Listening' : 'Idle'}
          </div>
        </div>
      </div>

      {/* Main Futuristic Panel */}
      <div className="flex flex-col items-center justify-center py-8 px-4">
        <div className="relative w-full max-w-2xl aspect-square">
          <canvas 
            ref={canvasRef} 
            className="absolute inset-0 w-full h-full rounded-3xl"
          />
          
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-2">Voice Assistant</h1>
              <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Speak naturally to control your environment
              </p>
            </div>
            
            <Button
              onClick={toggleListening}
              size="lg"
              className={`rounded-full w-24 h-24 flex items-center justify-center transition-all duration-300 ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                  : isDarkMode 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-900'
              } shadow-lg ${
                isListening 
                  ? 'shadow-red-500/30' 
                  : isDarkMode 
                    ? 'shadow-blue-500/20' 
                    : 'shadow-blue-300'
              }`}
            >
              {isListening ? (
                <MicOff className="h-10 w-10" />
              ) : (
                <Mic className="h-10 w-10" />
              )}
            </Button>
            
            <div className="mt-6 text-center max-w-md">
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {currentCommand || 'Click the microphone to start speaking'}
              </p>
              {aiResponse && (
                <div className={`mt-4 p-4 rounded-lg ${
                  isDarkMode ? 'bg-gray-800/50' : 'bg-white/50'
                } border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <p className="font-medium">JARVIS:</p>
                  <p>{aiResponse}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Control Dashboard */}
      <div className="px-4 pb-8">
        <div className="max-w-6xl mx-auto">
          {/* Desktop Apps */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <span className="mr-2">🖥️</span> Desktop Applications
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {desktopApps.map((app) => (
                <Card 
                  key={app.id}
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                    activeApp === app.name 
                      ? 'ring-2 ring-blue-500 bg-blue-500/10' 
                      : isDarkMode 
                        ? 'bg-gray-800/50 hover:bg-gray-700/50' 
                        : 'bg-white hover:bg-gray-100'
                  }`}
                  onClick={() => handleAppClick(app.name)}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl mb-2">{app.icon}</div>
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{app.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Web Apps */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <span className="mr-2">🌐</span> Web Applications
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {webApps.map((app) => (
                <Card 
                  key={app.id}
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                    activeApp === app.name 
                      ? 'ring-2 ring-blue-500 bg-blue-500/10' 
                      : isDarkMode 
                        ? 'bg-gray-800/50 hover:bg-gray-700/50' 
                        : 'bg-white hover:bg-gray-100'
                  }`}
                  onClick={() => handleAppClick(app.name)}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl mb-2">{app.icon}</div>
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{app.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Media Controls */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <span className="mr-2">🎵</span> Media Controls
            </h2>
            <Card className={isDarkMode ? 'bg-gray-800/50' : 'bg-white'}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Current Media</p>
                    <p className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
                      {activeApp === 'YouTube' ? 'YouTube - Playing' : 'No media playing'}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <Button 
                      size="icon" 
                      variant="ghost"
                      onClick={() => handleMediaControl('previous')}
                      className={isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-200 text-gray-900'}
                    >
                      <SkipBack className="h-5 w-5" />
                    </Button>
                    
                    <Button 
                      size="icon" 
                      className={`rounded-full w-12 h-12 ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}
                      onClick={() => handleMediaControl(isPlaying ? 'pause' : 'play')}
                    >
                      {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </Button>
                    
                    <Button 
                      size="icon" 
                      variant="ghost"
                      onClick={() => handleMediaControl('next')}
                      className={isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-200 text-gray-900'}
                    >
                      <SkipForward className="h-5 w-5" />
                    </Button>
                    
                    <Button 
                      size="icon" 
                      variant="ghost"
                      onClick={() => handleMediaControl('close')}
                      className={isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-200 text-gray-900'}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button 
                      size="icon" 
                      variant="ghost"
                      onClick={() => setIsMuted(!isMuted)}
                      className={isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-200 text-gray-900'}
                    >
                      {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    </Button>
                    <div className="w-24">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={isMuted ? 0 : volume}
                        onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                      />
                    </div>
                    <span className="text-sm w-8">{isMuted ? 0 : volume}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JarvisAssistant;