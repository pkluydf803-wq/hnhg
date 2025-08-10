'use client';

import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SonaLogo } from '@/components/sona-logo';
import { Play, Loader2, Moon, Sun, Save } from 'lucide-react';
import Link from 'next/link';
import { executeCode } from './actions';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from '@/components/theme-provider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type Language = 'javascript' | 'html' | 'java' | 'c' | 'cpp' | 'python';

const languageOptions: { value: Language; label: string; template: string, extension: string }[] = [
  { value: 'javascript', label: 'JavaScript', template: 'console.log("Hello, World!");', extension: 'js' },
  {
    value: 'html',
    label: 'HTML/CSS/JS',
    template: `<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
  <style>
    body { font-family: sans-serif; background-color: #f0f0f0; color: #333; padding: 1rem; }
    h1 { color: #29ABE2; }
  </style>
</head>
<body>
  <h1 class="font-headline">Hello from Sona Online Compiler!</h1>
  <p>This is a live preview.</p>
  <script>
    console.log('JavaScript is running inside the iframe!');
  </script>
</body>
</html>`,
    extension: 'html'
  },
  {
    value: 'python',
    label: 'Python',
    template: `name = input("What is your name? ")
print("Hello, " + name)`,
    extension: 'py'
  },
  {
    value: 'java',
    label: 'Java',
    template: `import java.util.Scanner;

public class HelloWorld {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.println("What is your name?");
        String name = scanner.nextLine();
        System.out.println("Hello, " + name);
        scanner.close();
    }
}`,
    extension: 'java'
  },
  {
    value: 'c',
    label: 'C',
    template: `#include <stdio.h>

int main() {
   char name[50];
   printf("What is your name? ");
   fgets(name, 50, stdin);
   printf("Hello, %s", name);
   return 0;
}`,
    extension: 'c'
  },
  {
    value: 'cpp',
    label: 'C++',
    template: `#include <iostream>
#include <string>

int main() {
    std::string name;
    std::cout << "What is your name? ";
    std::getline(std::cin, name);
    std::cout << "Hello, " << name;
    return 0;
}`,
    extension: 'cpp'
  },
];

function ThemeToggleButton() {
    const { theme, setTheme } = useTheme();

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    );
}

export default function Home() {
  const [language, setLanguage] = useState<Language>('python');
  const [code, setCode] = useState(languageOptions.find(l => l.value === 'python')?.template || '');
  const [output, setOutput] = useState('Click "Run" to see the output.');
  const [stdin, setStdin] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const [iframeSrcDoc, setIframeSrcDoc] = useState('');

  const handleLanguageChange = (value: Language) => {
    setLanguage(value);
    const newTemplate = languageOptions.find(l => l.value === value)?.template || '';
    setCode(newTemplate);
    setOutput('Click "Run" to see the output.');
    setIframeSrcDoc('');
  };
  
  const handleRun = async () => {
    const inputKeywords: Partial<Record<Language, string[]>> = {
      python: ['input('],
      java: ['Scanner', 'System.in'],
      c: ['scanf', 'fgets', 'getchar'],
      cpp: ['cin', 'getline'],
      javascript: ['process.stdin'],
    };

    const keywordsForCurrentLang = inputKeywords[language];
    if (keywordsForCurrentLang) {
      const mightNeedInput = keywordsForCurrentLang.some(keyword => code.includes(keyword));
      if (mightNeedInput && !stdin.trim()) {
        const proceed = window.confirm(
          'Your code might need input, but the input field is empty. Do you want to run it anyway?'
        );
        if (!proceed) {
          return; // Abort if user cancels
        }
      }
    }
    
    setIsProcessing(true);
    setIframeSrcDoc('');
    setOutput('');
    
    try {
      if (language === 'html') {
          setIframeSrcDoc(code);
      } else {
          const result = await executeCode({ code, language, stdin });
          if ('error' in result) {
              setOutput(`Error: ${result.error}`);
          } else {
              setOutput(result.output);
          }
      }
    } catch (e: any) {
        setOutput(`Error: ${e.message}`);
    } finally {
        setIsProcessing(false);
    }
  };

  const handleSave = () => {
    const currentLanguage = languageOptions.find(l => l.value === language);
    if (!currentLanguage) return;

    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sona-code.${currentLanguage.extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({
        title: 'File Saved',
        description: `Your code has been saved as sona-code.${currentLanguage.extension}`,
    });
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body">
      <header className="flex items-center justify-between p-2 md:p-4 border-b border-border flex-shrink-0">
        <SonaLogo />
        <div className="flex items-center gap-2 md:gap-4">
            <ThemeToggleButton />
            <Link href="/login">
                <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register">
                <Button>Sign Up</Button>
            </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row gap-4 p-2 md:p-4 overflow-hidden">
        {/* Editor Panel */}
        <div className="flex flex-col w-full md:w-1/2 h-full min-h-[300px] md:min-h-0">
            <Card className="flex-1 flex flex-col shadow-lg">
                <div className="p-2 border-b border-border flex justify-between items-center bg-card-foreground/5">
                    <Select onValueChange={(v: Language) => handleLanguageChange(v)} defaultValue={language}>
                        <SelectTrigger className="w-[180px] h-9">
                            <SelectValue placeholder="Select Language" />
                        </SelectTrigger>
                        <SelectContent>
                            {languageOptions.map(opt => (
                                <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={handleSave} disabled={isProcessing}>
                            <Save />
                            <span className="ml-2 hidden sm:inline">Save</span>
                        </Button>
                        <Button size="sm" onClick={handleRun} disabled={isProcessing}>
                           {isProcessing ? <Loader2 className="animate-spin" /> : <Play />}
                            <span className="ml-2 hidden sm:inline">Run</span>
                        </Button>
                    </div>
                </div>
                <CardContent className="p-0 flex-1">
                    <Textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Write your code here..."
                        className="w-full h-full resize-none border-0 rounded-none font-code text-base bg-card focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                </CardContent>
            </Card>
        </div>

        {/* Output/Input Panel */}
        <div className="flex flex-col w-full md:w-1/2 h-full min-h-[300px] md:min-h-0">
          <Tabs defaultValue="output" className="h-full flex flex-col">
            <TabsList>
                <TabsTrigger value="output">Output</TabsTrigger>
                <TabsTrigger value="input">Input</TabsTrigger>
            </TabsList>
            <TabsContent value="output" className="flex-1 h-full">
                 <Card className="h-full shadow-lg">
                    <CardContent className="p-0 h-full">
                        {language === 'html' ? (
                            <iframe
                                srcDoc={iframeSrcDoc}
                                title="Output"
                                sandbox="allow-scripts"
                                className="w-full h-full border-0 bg-white"
                            />
                        ) : (
                            <div className="p-4 bg-card h-full overflow-auto">
                                <pre className="font-code text-sm whitespace-pre-wrap">{output}</pre>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="input" className="flex-1 h-full">
                <Card className="h-full shadow-lg">
                    <CardHeader className="p-2 border-b border-border">
                        <CardTitle className="text-lg">Standard Input (stdin)</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 h-full">
                        <Textarea
                            value={stdin}
                            onChange={(e) => setStdin(e.target.value)}
                            placeholder="Enter input for your program here..."
                            className="w-full h-full resize-none border-0 rounded-none font-code text-base bg-card focus-visible:ring-0 focus-visible:ring-offset-0"
                        />
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
