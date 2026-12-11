import { Injectable } from '@nestjs/common';
import type { AutentificetsLietotajs } from '../drosiba/drosiba.tipi.js';

const KATALOGA_ADRESE = 'https://jalatvia.lv/katalogs/physix';

@Injectable()
export class MaksajumiServiss {
  iegutPlanus() {
    return {
      katalogaAdrese: KATALOGA_ADRESE,
      plani: [
        { id: 'menesha', nosaukums: 'Mēneša plāns', cenaCenti: 499, valuta: 'EUR', intervals: 'mēnesī' },
        { id: 'gada', nosaukums: 'Mācību gada plāns', cenaCenti: 2999, valuta: 'EUR', intervals: 'gadā' },
      ],
    };
  }

  izveidotCheckout(_lietotajs: AutentificetsLietotajs, plans: 'menesha' | 'gada') {
    return {
      plans,
      adrese: KATALOGA_ADRESE,
    };
  }
}
