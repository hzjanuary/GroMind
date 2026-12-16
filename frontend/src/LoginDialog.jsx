// src/LoginDialog.jsx
import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth.js';
import { useDemo } from './hooks/useDemo.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2, User, Mail, Lock, FlaskConical } from 'lucide-react';

function LoginDialog({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const [activeTab, setActiveTab] = useState('login');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({
    emailOrUsername: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (isDemoMode) {
      setError(
        isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không hỗ trợ đăng nhập.'
          : 'Không thể đăng nhập trong chế độ dữ liệu mẫu cục bộ.',
      );
      return;
    }

    if (!loginForm.emailOrUsername.trim() || !loginForm.password) {
      setError('Vui lòng điền đầy đủ thông tin');
      return;
    }

    setIsLoading(true);
    try {
      const result = await login(
        loginForm.emailOrUsername.trim(),
        loginForm.password,
      );

      if (result.success) {
        onClose();
        setLoginForm({ emailOrUsername: '', password: '' });
      } else {
        setError(result.error);
      }
    } catch {
      setError('Đã xảy ra lỗi, vui lòng thử lại');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (isDemoMode) {
      setError(
        isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không hỗ trợ đăng ký tài khoản.'
          : 'Không thể đăng ký trong chế độ dữ liệu mẫu cục bộ.',
      );
      return;
    }

    if (
      !registerForm.name.trim() ||
      !registerForm.email.trim() ||
      !registerForm.username.trim() ||
      !registerForm.password
    ) {
      setError('Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    if (registerForm.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setIsLoading(true);
    try {
      const result = await register(
        registerForm.name.trim(),
        registerForm.email.trim(),
        registerForm.username.trim(),
        registerForm.password,
      );

      if (result.success) {
        onClose();
        setRegisterForm({
          name: '',
          email: '',
          username: '',
          password: '',
          confirmPassword: '',
        });
      } else {
        setError(result.error);
      }
    } catch {
      setError('Đã xảy ra lỗi, vui lòng thử lại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[440px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl text-foreground">
            Chào mừng đến với GroMind
          </DialogTitle>
          <DialogDescription>
            Đăng nhập hoặc tạo tài khoản để lưu địa chỉ, yêu thích và theo dõi đơn hàng.
          </DialogDescription>
        </DialogHeader>

        {isDemoMode && (
          <Alert className="border-[#E8B894] bg-[#FEF1E6] dark:bg-[#2F1F15] text-[#7D3110] dark:text-[#F6C4A4]">
            <FlaskConical className="h-4 w-4 text-[#D95D22]" />
            <AlertDescription className="space-y-2">
              <p>
                {isPublicDemo
                  ? 'Bản xem trước công khai chỉ đọc không hỗ trợ đăng nhập hoặc gửi thông tin tài khoản qua mạng.'
                  : 'Chế độ dữ liệu mẫu cục bộ đang bật nên không gửi thông tin đăng nhập qua mạng.'}
              </p>
              {canExitDemo && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={disableDemoMode}
                  className="h-7 text-xs"
                >
                  Thoát chế độ mẫu để đăng nhập thật
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}

        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val);
            setError('');
          }}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Đăng nhập</TabsTrigger>
            <TabsTrigger value="register">Đăng ký</TabsTrigger>
          </TabsList>

          {/* Login Tab */}
          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email hoặc Tên đăng nhập</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="login-email"
                    type="text"
                    placeholder="example@email.com hoặc username"
                    value={loginForm.emailOrUsername}
                    onChange={(e) =>
                      setLoginForm({
                        ...loginForm,
                        emailOrUsername: e.target.value,
                      })
                    }
                    className="pl-10"
                    disabled={isLoading || isDemoMode}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, password: e.target.value })
                    }
                    className="pl-10"
                    disabled={isLoading || isDemoMode}
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || isDemoMode}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang đăng nhập...
                  </>
                ) : (
                  'Đăng nhập'
                )}
              </Button>
            </form>
          </TabsContent>

          {/* Register Tab */}
          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-3.5 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="register-name">Họ tên</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-name"
                    type="text"
                    placeholder="Nguyễn Văn A"
                    value={registerForm.name}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, name: e.target.value })
                    }
                    className="pl-10"
                    disabled={isLoading || isDemoMode}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-username">Tên đăng nhập</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-username"
                    type="text"
                    placeholder="Không chứa khoảng trắng"
                    value={registerForm.username}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        username: e.target.value,
                      })
                    }
                    className="pl-10"
                    disabled={isLoading || isDemoMode}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="example@email.com"
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        email: e.target.value,
                      })
                    }
                    className="pl-10"
                    disabled={isLoading || isDemoMode}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-password">Mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-password"
                    type="password"
                    placeholder="Tối thiểu 6 ký tự"
                    value={registerForm.password}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        password: e.target.value,
                      })
                    }
                    className="pl-10"
                    disabled={isLoading || isDemoMode}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-confirm">Xác nhận mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-confirm"
                    type="password"
                    placeholder="Nhập lại mật khẩu"
                    value={registerForm.confirmPassword}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="pl-10"
                    disabled={isLoading || isDemoMode}
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || isDemoMode}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang đăng ký...
                  </>
                ) : (
                  'Tạo tài khoản'
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

export default LoginDialog;
