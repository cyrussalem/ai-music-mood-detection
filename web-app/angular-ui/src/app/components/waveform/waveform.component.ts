import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import WaveSurfer from 'wavesurfer.js';

@Component({
  selector: 'app-waveform',
  standalone: true,
  imports: [],
  templateUrl: './waveform.component.html',
  styleUrl: './waveform.component.scss'
})
export class WaveformComponent implements OnInit {
  @ViewChild('waveform') waveformEl!: ElementRef;
  wavesurfer!: WaveSurfer;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    this.wavesurfer = WaveSurfer.create({
      container: this.waveformEl.nativeElement,
      waveColor: 'violet',
      progressColor: 'purple',
      height: 100 // Set the height of the waveform
    });

    setInterval(() => {
      console.log('reading wave file')
      this.wavesurfer.load('assets/input-audio.wav'); // Make sure the path is correct
      this.cdr.detectChanges();
    }, 1000);
  }

  playPause(): void {
    this.wavesurfer.playPause();
  }

  ngOnDestroy(): void {
    if (this.wavesurfer) {
      this.wavesurfer.destroy();
    }
  }
}
