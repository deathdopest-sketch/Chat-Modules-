import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox
import threading
import time
from datetime import datetime

class GrimReaperGUI:
    """
    Death/Grim Reaper themed GUI template for any bot
    Dark gothic aesthetic with skull motifs and eerie colors
    """
    
    def __init__(self, bot_instance=None):
        self.bot = bot_instance
        self.root = tk.Tk()
        self.setup_window()
        self.setup_styles()
        self.create_widgets()
        self.running = False
        
    def setup_window(self):
        """Configure main window with dark theme"""
        self.root.title("💀 GRIM REAPER BOT INTERFACE 💀")
        self.root.geometry("900x700")
        self.root.configure(bg='#0d0d0d')
        self.root.resizable(True, True)
        
        # Set window icon (you can replace with actual icon file)
        try:
            # self.root.iconbitmap('skull_icon.ico')  # Uncomment if you have an icon
            pass
        except:
            pass
            
    def setup_styles(self):
        """Setup dark gothic color scheme"""
        self.colors = {
            'bg_main': '#0d0d0d',        # Deep black
            'bg_secondary': '#1a1a1a',    # Dark gray
            'bg_accent': '#2d1b1b',       # Dark red
            'fg_main': '#e0e0e0',         # Light gray text
            'fg_accent': '#ff4444',       # Blood red
            'fg_success': '#44ff44',      # Toxic green
            'fg_warning': '#ffaa00',      # Orange
            'border': '#444444'           # Medium gray
        }
        
        # Configure ttk styles
        style = ttk.Style()
        style.theme_use('clam')
        
        # Button styles
        style.configure('Reaper.TButton',
                       background=self.colors['bg_accent'],
                       foreground=self.colors['fg_main'],
                       borderwidth=2,
                       focuscolor='none',
                       font=('Consolas', 10, 'bold'))
        
        style.map('Reaper.TButton',
                 background=[('active', '#ff4444'),
                           ('pressed', '#aa2222')])
        
        # Frame styles
        style.configure('Reaper.TFrame',
                       background=self.colors['bg_secondary'],
                       borderwidth=2,
                       relief='groove')
                       
    def create_widgets(self):
        """Create all GUI widgets"""
        self.create_header()
        self.create_control_panel()
        self.create_status_panel()
        self.create_log_panel()
        self.create_stats_panel()
        
    def create_header(self):
        """Create header with title and skull ASCII"""
        header_frame = tk.Frame(self.root, bg=self.colors['bg_main'])
        header_frame.pack(fill='x', padx=10, pady=5)
        
        # ASCII Skull Art
        skull_art = """
        ⠀⠀⠀⠀⠀⠀⠀⠀⢀⣠⣤⣴⣶⣶⣶⣶⣶⠶⣶⣤⣤⣀⠀⠀⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⠀⠀⢀⣤⣾⣿⣿⣿⣿⣿⣿⣿⡿⠿⠿⠿⠿⢿⣿⣶⣤⣀⠀⠀⠀
        ⠀⠀⠀⠀⠀⠀⢠⣴⣿⣿⣿⣿⣿⣿⣿⣿⠏⠀⠀⠀⠀⠀⠀⠀⠈⠙⠿⣿⣦⠀
        ⠀⠀⠀⠀⠀⣰⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⣿⡆
        ⠀⠀⠀⠀⢰⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡇⠀⣤⣤⠀⠀⠀⠀⣤⣤⠀⠀⠀⣿⡇
        ⠀⠀⠀⠀⢸⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⠇
        ⠀⠀⠀⠀⠈⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⡀⠀⠀⢀⣀⣀⡀⠀⠀⠀⢀⣼⡟⠀
        ⠀⠀⠀⠀⠀⠀⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣶⣾⣿⣿⣿⣿⣷⣶⣾⡿⠋⠀⠀
        ⠀⠀⠀⠀⠀⠀⠀⠈⠛⠻⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠛⠁⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠛⠛⠿⠿⠿⠿⠛⠛⠉⠁⠀⠀⠀⠀⠀⠀⠀
        """
        
        tk.Label(header_frame, text=skull_art, 
                fg=self.colors['fg_accent'], 
                bg=self.colors['bg_main'],
                font=('Consolas', 8)).pack()
                
        tk.Label(header_frame, text="💀 GRIM REAPER BOT CONTROL PANEL 💀", 
                fg=self.colors['fg_accent'], 
                bg=self.colors['bg_main'],
                font=('Impact', 16, 'bold')).pack()
                
    def create_control_panel(self):
        """Create control buttons panel"""
        control_frame = ttk.Frame(self.root, style='Reaper.TFrame')
        control_frame.pack(fill='x', padx=10, pady=5)
        
        tk.Label(control_frame, text="⚰️ SOUL HARVEST CONTROLS ⚰️", 
                fg=self.colors['fg_main'], 
                bg=self.colors['bg_secondary'],
                font=('Consolas', 12, 'bold')).pack(pady=5)
        
        # Button frame
        btn_frame = tk.Frame(control_frame, bg=self.colors['bg_secondary'])
        btn_frame.pack(pady=10)
        
        # Control buttons
        self.start_btn = ttk.Button(btn_frame, text="🔥 AWAKEN THE REAPER 🔥", 
                                   command=self.start_bot, style='Reaper.TButton')
        self.start_btn.pack(side='left', padx=5)
        
        self.stop_btn = ttk.Button(btn_frame, text="⛔ RETURN TO GRAVE ⛔", 
                                  command=self.stop_bot, style='Reaper.TButton')
        self.stop_btn.pack(side='left', padx=5)
        
        self.stats_btn = ttk.Button(btn_frame, text="📊 SOUL COUNT 📊", 
                                   command=self.show_stats, style='Reaper.TButton')
        self.stats_btn.pack(side='left', padx=5)
        
        self.clear_btn = ttk.Button(btn_frame, text="🗑️ PURGE LOGS 🗑️", 
                                   command=self.clear_logs, style='Reaper.TButton')
        self.clear_btn.pack(side='left', padx=5)
        
    def create_status_panel(self):
        """Create status display panel"""
        status_frame = ttk.Frame(self.root, style='Reaper.TFrame')
        status_frame.pack(fill='x', padx=10, pady=5)
        
        tk.Label(status_frame, text="💀 REAPER STATUS 💀", 
                fg=self.colors['fg_main'], 
                bg=self.colors['bg_secondary'],
                font=('Consolas', 12, 'bold')).pack()
        
        # Status indicators
        status_inner = tk.Frame(status_frame, bg=self.colors['bg_secondary'])
        status_inner.pack(fill='x', padx=10, pady=5)
        
        # Power status
        tk.Label(status_inner, text="Power:", 
                fg=self.colors['fg_main'], 
                bg=self.colors['bg_secondary'],
                font=('Consolas', 10)).grid(row=0, column=0, sticky='w')
        
        self.power_status = tk.Label(status_inner, text="⚫ DORMANT", 
                                    fg=self.colors['fg_warning'], 
                                    bg=self.colors['bg_secondary'],
                                    font=('Consolas', 10, 'bold'))
        self.power_status.grid(row=0, column=1, sticky='w', padx=10)
        
        # Operation count
        tk.Label(status_inner, text="Souls Harvested:", 
                fg=self.colors['fg_main'], 
                bg=self.colors['bg_secondary'],
                font=('Consolas', 10)).grid(row=1, column=0, sticky='w')
        
        self.operation_count = tk.Label(status_inner, text="0", 
                                       fg=self.colors['fg_success'], 
                                       bg=self.colors['bg_secondary'],
                                       font=('Consolas', 10, 'bold'))
        self.operation_count.grid(row=1, column=1, sticky='w', padx=10)
        
        # Last operation
        tk.Label(status_inner, text="Last Harvest:", 
                fg=self.colors['fg_main'], 
                bg=self.colors['bg_secondary'],
                font=('Consolas', 10)).grid(row=2, column=0, sticky='w')
        
        self.last_operation = tk.Label(status_inner, text="Never", 
                                      fg=self.colors['fg_main'], 
                                      bg=self.colors['bg_secondary'],
                                      font=('Consolas', 10))
        self.last_operation.grid(row=2, column=1, sticky='w', padx=10)
        
    def create_log_panel(self):
        """Create scrolling log display"""
        log_frame = ttk.Frame(self.root, style='Reaper.TFrame')
        log_frame.pack(fill='both', expand=True, padx=10, pady=5)
        
        tk.Label(log_frame, text="🕯️ REAPER'S GRIMOIRE (LOGS) 🕯️", 
                fg=self.colors['fg_main'], 
                bg=self.colors['bg_secondary'],
                font=('Consolas', 12, 'bold')).pack()
        
        # Scrolled text widget for logs
        self.log_text = scrolledtext.ScrolledText(
            log_frame,
            bg=self.colors['bg_main'],
            fg=self.colors['fg_main'],
            font=('Consolas', 9),
            height=15,
            borderwidth=2,
            relief='sunken'
        )
        self.log_text.pack(fill='both', expand=True, padx=5, pady=5)
        
        # Initial welcome message
        self.log_message("💀 Grim Reaper Bot Interface Initialized", "SUCCESS")
        self.log_message("⚰️ Ready to harvest souls...", "INFO")
        
    def create_stats_panel(self):
        """Create statistics display (initially hidden)"""
        self.stats_window = None
        
    def log_message(self, message, level="INFO"):
        """Add message to log with timestamp and styling"""
        timestamp = datetime.now().strftime("%H:%M:%S")
        
        # Color coding for different log levels
        colors = {
            "INFO": self.colors['fg_main'],
            "SUCCESS": self.colors['fg_success'],
            "WARNING": self.colors['fg_warning'],
            "ERROR": self.colors['fg_accent']
        }
        
        formatted_msg = f"[{timestamp}] [{level}] {message}\n"
        
        self.log_text.insert(tk.END, formatted_msg)
        self.log_text.see(tk.END)  # Auto-scroll to bottom
        
        # Color the last line
        line_start = self.log_text.index("end-2c linestart")
        line_end = self.log_text.index("end-1c")
        
        tag_name = f"{level}_{timestamp}"
        self.log_text.tag_add(tag_name, line_start, line_end)
        self.log_text.tag_config(tag_name, foreground=colors.get(level, colors["INFO"]))
        
    def start_bot(self):
        """Start the bot operations"""
        if not self.running:
            self.running = True
            self.power_status.config(text="🔥 ACTIVE", fg=self.colors['fg_success'])
            self.log_message("⚰️ The Reaper awakens from eternal slumber...", "SUCCESS")
            self.log_message("🔥 Beginning soul harvest operations", "INFO")
            
            # Start bot thread
            if self.bot:
                bot_thread = threading.Thread(target=self.run_bot_loop, daemon=True)
                bot_thread.start()
            else:
                # Demo mode if no bot attached
                demo_thread = threading.Thread(target=self.demo_mode, daemon=True)
                demo_thread.start()
                
    def stop_bot(self):
        """Stop the bot operations"""
        if self.running:
            self.running = False
            self.power_status.config(text="⚫ DORMANT", fg=self.colors['fg_warning'])
            self.log_message("⛔ The Reaper returns to the shadows...", "WARNING")
            self.log_message("💀 Soul harvest operations ceased", "INFO")
            
    def run_bot_loop(self):
        """Main bot operation loop"""
        operation_count = 0
        
        while self.running:
            try:
                if self.bot:
                    # Run actual bot operation
                    result = self.bot.run_cycle()
                    operation_count += 1
                    
                    if result:
                        self.log_message(f"💀 Soul #{operation_count} harvested successfully", "SUCCESS")
                    else:
                        self.log_message(f"⚠️ Soul harvest failed - target escaped", "WARNING")
                        
                    # Update GUI
                    self.root.after(0, lambda: self.operation_count.config(text=str(operation_count)))
                    self.root.after(0, lambda: self.last_operation.config(text=datetime.now().strftime("%H:%M:%S")))
                    
                time.sleep(2)  # Pause between operations
                
            except Exception as e:
                self.log_message(f"💥 Reaper encountered dark magic: {str(e)}", "ERROR")
                time.sleep(5)
                
    def demo_mode(self):
        """Demo mode when no bot is attached"""
        operation_count = 0
        demo_messages = [
            "Scanning for lost souls...",
            "Detected wayward spirit...",
            "Collecting ethereal essence...",
            "Soul successfully harvested",
            "Adding to the eternal collection...",
            "Searching darker realms...",
            "Found ancient spirit...",
            "Negotiating with death itself...",
            "Another soul claimed by darkness..."
        ]
        
        while self.running:
            try:
                operation_count += 1
                message = demo_messages[operation_count % len(demo_messages)]
                self.log_message(f"💀 {message}", "SUCCESS")
                
                # Update counters
                self.root.after(0, lambda: self.operation_count.config(text=str(operation_count)))
                self.root.after(0, lambda: self.last_operation.config(text=datetime.now().strftime("%H:%M:%S")))
                
                time.sleep(3)
                
            except Exception as e:
                self.log_message(f"💥 Demo error: {str(e)}", "ERROR")
                time.sleep(5)
                
    def show_stats(self):
        """Show detailed statistics window"""
        if self.stats_window and self.stats_window.winfo_exists():
            self.stats_window.lift()
            return
            
        self.stats_window = tk.Toplevel(self.root)
        self.stats_window.title("💀 Soul Harvest Statistics 💀")
        self.stats_window.geometry("400x300")
        self.stats_window.configure(bg=self.colors['bg_main'])
        
        # Stats content
        stats_frame = tk.Frame(self.stats_window, bg=self.colors['bg_secondary'])
        stats_frame.pack(fill='both', expand=True, padx=10, pady=10)
        
        tk.Label(stats_frame, text="📊 REAPER'S LEDGER 📊", 
                fg=self.colors['fg_accent'], 
                bg=self.colors['bg_secondary'],
                font=('Impact', 14, 'bold')).pack(pady=10)
        
        # Get stats from bot if available
        if self.bot:
            try:
                stats = self.bot.get_stats()
                stats_text = f"""
    Bot Name: {stats.get('bot_name', 'Unknown')}
    Operations: {stats.get('operations_completed', 0)}
    Errors: {stats.get('errors_encountered', 0)}
    Success Rate: {stats.get('success_rate', 0):.1f}%
    Uptime: {stats.get('uptime_seconds', 0)} seconds
                """
            except:
                stats_text = "No statistics available from bot"
        else:
            stats_text = "Demo Mode - No real statistics"
            
        tk.Label(stats_frame, text=stats_text, 
                fg=self.colors['fg_main'], 
                bg=self.colors['bg_secondary'],
                font=('Consolas', 10),
                justify='left').pack(pady=10)
                
    def clear_logs(self):
        """Clear the log display"""
        self.log_text.delete(1.0, tk.END)
        self.log_message("🧹 Grimoire pages cleared by dark magic", "INFO")
        
    def attach_bot(self, bot_instance):
        """Attach a bot instance to the GUI"""
        self.bot = bot_instance
        self.log_message(f"🤝 Bot '{bot_instance.__class__.__name__}' summoned to serve the Reaper", "SUCCESS")
        
    def run(self):
        """Start the GUI main loop"""
        self.log_message("👁️ Interface fully manifested - awaiting commands...", "INFO")
        self.root.mainloop()


# Example usage - can be imported and used with any bot
if __name__ == "__main__":
    # Demo mode - run without a bot attached
    gui = GrimReaperGUI()
    gui.run()
    
    # To use with your existing bot:
    # from your_bot_module import YourBotClass
    # bot = YourBotClass(config)
    # gui = GrimReaperGUI(bot)
    # gui.run()
