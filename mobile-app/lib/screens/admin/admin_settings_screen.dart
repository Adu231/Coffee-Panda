import 'package:flutter/material.dart';
import '../../services/api_service.dart';

class AdminSettingsScreen extends StatefulWidget {
  const AdminSettingsScreen({super.key});

  @override
  State<AdminSettingsScreen> createState() => _AdminSettingsScreenState();
}

class _AdminSettingsScreenState extends State<AdminSettingsScreen> {
  final _nameCtrl = TextEditingController(text: 'Coffee Panda Cafe');
  final _phoneCtrl = TextEditingController(text: '+1 234 567 8900');
  final _hoursCtrl = TextEditingController(text: '08:00 AM - 10:00 PM');
  final _deliveryCtrl = TextEditingController(text: '2.50');
  final _noticeCtrl = TextEditingController(text: 'Welcome to Coffee Panda Cafe!');
  bool _isOpen = true;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    setState(() => _isLoading = true);
    final res = await ApiService.get('/settings');
    if (mounted) {
      if (res['success'] == true && res['settings'] != null) {
        final s = res['settings'];
        _nameCtrl.text = s['cafeName'] ?? 'Coffee Panda Cafe';
        _phoneCtrl.text = s['phone'] ?? '+1 234 567 8900';
        _hoursCtrl.text = s['openingHours'] ?? '08:00 AM - 10:00 PM';
        _deliveryCtrl.text = (s['deliveryCharge'] ?? 2.50).toString();
        _noticeCtrl.text = s['noticeBanner'] ?? '';
        _isOpen = s['isOpenForOrders'] ?? true;
      }
      setState(() => _isLoading = false);
    }
  }

  Future<void> _saveSettings() async {
    final payload = {
      'cafeName': _nameCtrl.text.trim(),
      'phone': _phoneCtrl.text.trim(),
      'openingHours': _hoursCtrl.text.trim(),
      'deliveryCharge': double.tryParse(_deliveryCtrl.text) ?? 2.50,
      'noticeBanner': _noticeCtrl.text.trim(),
      'isOpenForOrders': _isOpen,
    };

    final res = await ApiService.put('/settings', payload);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(res['message'] ?? 'Settings saved')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cafe Configuration')),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Cafe Display Name')),
                  const SizedBox(height: 12),
                  TextField(controller: _phoneCtrl, decoration: const InputDecoration(labelText: 'Contact Phone')),
                  const SizedBox(height: 12),
                  TextField(controller: _hoursCtrl, decoration: const InputDecoration(labelText: 'Opening Hours')),
                  const SizedBox(height: 12),
                  TextField(controller: _deliveryCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Standard Delivery Charge (\$)')),
                  const SizedBox(height: 12),
                  TextField(controller: _noticeCtrl, decoration: const InputDecoration(labelText: 'Announcement Banner Message')),
                  const SizedBox(height: 16),
                  SwitchListTile(
                    title: const Text('Open for Online Orders'),
                    subtitle: const Text('Allow customers to place new COD orders'),
                    value: _isOpen,
                    activeColor: const Color(0xFFD97706),
                    onChanged: (val) => setState(() => _isOpen = val),
                  ),
                  const SizedBox(height: 30),
                  SizedBox(
                    width: double.infinity,
                    height: 50,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF4A2E2B),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: _saveSettings,
                      child: const Text('SAVE SETTINGS', style: TextStyle(fontWeight: FontWeight.bold)),
                    ),
                  ),
                ],
              ),
            ),
    );
  }
}
