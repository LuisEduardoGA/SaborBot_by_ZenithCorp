// scripts/test-email-deliverability.ts
import { emailService } from '../lib/email/emailService';

interface TestResult {
  email: string;
  provider: string;
  status: 'success' | 'error';
  message: string;
  timestamp: Date;
}

class EmailDeliverabilityTester {
  private testEmails = [
    // Direcciones de prueba para diferentes proveedores
    { email: 'test@mail-tester.com', provider: 'Mail-Tester' },
    { email: 'check-auth@verifier.port25.com', provider: 'Port25' },
  ];

  async runTests(): Promise<TestResult[]> {
    console.log('🧪 Iniciando pruebas de deliverability...\n');
    
    const results: TestResult[] = [];
    
    // Verificar configuración primero
    const configOk = await emailService.verifyConnection();
    if (!configOk) {
      console.log('❌ Error en configuración de correo. Abortando pruebas.');
      return [];
    }

    console.log('✅ Configuración verificada correctamente\n');

    // Probar envío a diferentes servicios
    for (const test of this.testEmails) {
      console.log(`📧 Probando envío a ${test.provider} (${test.email})...`);
      
      try {
        const sent = await emailService.sendWelcomeEmail({
          nombre: 'Usuario de Prueba',
          email: test.email
        });

        const result: TestResult = {
          email: test.email,
          provider: test.provider,
          status: sent ? 'success' : 'error',
          message: sent ? 'Correo enviado exitosamente' : 'Error al enviar correo',
          timestamp: new Date()
        };

        results.push(result);
        
        if (sent) {
          console.log(`   ✅ Enviado a ${test.provider}`);
        } else {
          console.log(`   ❌ Error enviando a ${test.provider}`);
        }

        // Esperar entre envíos para evitar rate limiting
        await this.delay(2000);
        
      } catch (error) {
        const result: TestResult = {
          email: test.email,
          provider: test.provider,
          status: 'error',
          message: error instanceof Error ? error.message : 'Error desconocido',
          timestamp: new Date()
        };

        results.push(result);
        console.log(`   ❌ Error: ${result.message}`);
      }
    }

    return results;
  }

  async testWithRealEmail(email: string, nombre: string = 'Usuario Real'): Promise<boolean> {
    console.log(`\n🎯 Probando con correo real: ${email}`);
    
    try {
      const sent = await emailService.sendWelcomeEmail({ nombre, email });
      
      if (sent) {
        console.log('✅ Correo enviado exitosamente');
        console.log('📋 Revisa tu bandeja de entrada y carpeta de spam');
        console.log('📊 Si llegó a spam, márcalo como "No es spam"');
        return true;
      } else {
        console.log('❌ Error al enviar correo');
        return false;
      }
    } catch (error) {
      console.log(`❌ Error: ${error instanceof Error ? error.message : 'Desconocido'}`);
      return false;
    }
  }

  printResults(results: TestResult[]): void {
    console.log('\n📊 RESULTADOS DE DELIVERABILITY:');
    console.log('═'.repeat(50));
    
    results.forEach(result => {
      const status = result.status === 'success' ? '✅' : '❌';
      console.log(`${status} ${result.provider.padEnd(15)} | ${result.email}`);
      if (result.status === 'error') {
        console.log(`   └─ ${result.message}`);
      }
    });

    console.log('\n📋 PRÓXIMOS PASOS:');
    console.log('1. Visita https://www.mail-tester.com/test para ver el score');
    console.log('2. Revisa el reporte de Port25 en tu email');
    console.log('3. Prueba con correos reales de diferentes proveedores');
    console.log('4. Monitorea las tasas de entrega en producción\n');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Script principal
async function main() {
  const args = process.argv.slice(2);
  const tester = new EmailDeliverabilityTester();
  
  if (args[0] === '--real-email' && args[1]) {
    // Probar con email real
    const email = args[1];
    const nombre = args[2] || 'Usuario de Prueba';
    await tester.testWithRealEmail(email, nombre);
  } else {
    // Ejecutar pruebas automáticas
    const results = await tester.runTests();
    tester.printResults(results);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

export { EmailDeliverabilityTester };