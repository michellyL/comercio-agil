// Ajuste de estoque: informa o saldo CONTADO e o sistema registra a diferença no histórico.
import { montarMovimento } from '../componentes/movimento.js';
await montarMovimento({ tipo: 'ajuste' });
